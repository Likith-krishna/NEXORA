import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type {
  Commitment,
  CommitmentStatus,
  Prisma,
} from '../../generated/prisma/client.js';
import type { AuthUser } from '../../common/auth/auth-user.js';
import { AuditService, type Db } from '../../common/audit/audit.service.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { assertTransition, TERMINAL_STATUSES } from './commitment-rules.js';
import { settledOutcome } from './milestone-rules.js';

const DAY_MS = 86_400_000;

export interface TransitionOptions {
  actorId: string | null;
  action: string;
  data?: Prisma.CommitmentUncheckedUpdateManyInput;
  metadata?: Prisma.InputJsonObject;
}

/**
 * The commitment state machine: every status change goes through
 * `transition`, and milestone expiry and settlement move a commitment to its
 * outcome.
 */
@Injectable()
export class CommitmentLifecycleService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  /**
   * The single entry point for status changes. Validates the transition
   * against the state machine and applies it with a compare-and-set update so
   * concurrent writers cannot skip or repeat a step. Records an audit entry.
   */
  async transition(
    db: Db,
    id: string,
    from: CommitmentStatus[],
    to: CommitmentStatus,
    options: TransitionOptions,
  ): Promise<Commitment> {
    for (const status of from) assertTransition(status, to);
    const result = await db.commitment.updateMany({
      where: { id, status: { in: from } },
      data: { ...options.data, status: to },
    });
    if (result.count !== 1) {
      const current = await db.commitment.findUnique({
        where: { id },
        select: { status: true },
      });
      if (!current) throw new NotFoundException(`Commitment ${id} not found`);
      throw new ConflictException(
        `Commitment is ${current.status}; cannot move to ${to}`,
      );
    }
    await this.audit.record(db, {
      actorId: options.actorId,
      action: options.action,
      entityType: 'Commitment',
      entityId: id,
      metadata: { from, to, ...options.metadata },
    });
    return db.commitment.findUniqueOrThrow({ where: { id } });
  }

  /**
   * Expires open milestones past their own deadline, then settles commitments
   * with nothing left open: EXECUTED if a milestone was released, otherwise
   * EXPIRED. For a commitment registered on-chain the registry is
   * authoritative; the listener applies its MilestoneExpired events instead.
   */
  async expireOverdue(actor: AuthUser | null, now = new Date()) {
    const lapsed = await this.prisma.client.milestone.findMany({
      where: {
        status: 'OPEN',
        deadlineAt: { lt: now },
        commitment: { onchainId: null },
      },
      select: { commitmentId: true, index: true },
    });
    for (const m of lapsed) {
      await this.prisma.client.$transaction((tx) =>
        this.expireMilestone(tx, m.commitmentId, m.index, {
          actorId: actor?.id ?? null,
          at: now,
        }),
      );
    }
    // v1 rule, kept: a triggered commitment past its overall deadline expires.
    const overdue = await this.prisma.client.commitment.findMany({
      where: {
        status: { in: ['TRIGGERED', 'MIGRATION_SUBMITTED'] },
        deadlineAt: { lt: now },
      },
      select: { id: true },
    });
    const expired: string[] = [];
    for (const c of overdue) {
      try {
        const settled = await this.prisma.client.$transaction(async (tx) => {
          await tx.milestone.updateMany({
            where: { commitmentId: c.id, status: { in: ['PENDING', 'OPEN'] } },
            data: { status: 'EXPIRED', expiredAt: now },
          });
          return this.settleMilestones(tx, c.id, {
            actorId: actor?.id ?? null,
            reason: 'deadline passed',
          });
        });
        if (settled === 'EXPIRED') expired.push(c.id);
      } catch (error) {
        if (!(error instanceof ConflictException)) throw error;
      }
    }
    return { expired };
  }

  /** Opens every pending milestone when the commitment triggers. */
  async openMilestones(db: Db, commitmentId: string, triggeredAt: Date) {
    const pending = await db.milestone.findMany({
      where: { commitmentId, status: 'PENDING' },
    });
    for (const m of pending) {
      await db.milestone.updateMany({
        where: { id: m.id, status: 'PENDING' },
        data: {
          status: 'OPEN',
          deadlineAt: new Date(triggeredAt.getTime() + m.deadlineDays * DAY_MS),
        },
      });
    }
  }

  /**
   * Expires one open milestone (compare-and-set), withdraws migrations still
   * in review for it, then settles the commitment.
   */
  async expireMilestone(
    db: Db,
    commitmentId: string,
    index: number,
    options: { actorId: string | null; at?: Date; txHash?: string },
  ) {
    const updated = await db.milestone.updateMany({
      where: { commitmentId, index, status: { in: ['PENDING', 'OPEN'] } },
      data: { status: 'EXPIRED', expiredAt: options.at ?? new Date() },
    });
    if (updated.count === 0) return null;
    const stale = await db.migrationPR.findMany({
      where: {
        commitmentId,
        milestoneIndex: index,
        reviewStatus: 'PENDING_REVIEW',
      },
      select: { id: true },
    });
    for (const pr of stale) {
      await db.migrationPR.update({
        where: { id: pr.id },
        data: { reviewStatus: 'REJECTED' },
      });
      await this.audit.record(db, {
        actorId: options.actorId,
        action: 'migration.milestone_expired',
        entityType: 'MigrationPR',
        entityId: pr.id,
        metadata: {
          commitmentId,
          milestoneIndex: index,
          txHash: options.txHash ?? null,
        },
      });
    }
    await this.audit.record(db, {
      actorId: options.actorId,
      action: 'milestone.expired',
      entityType: 'Commitment',
      entityId: commitmentId,
      metadata: { milestoneIndex: index, txHash: options.txHash ?? null },
    });
    return this.settleMilestones(db, commitmentId, {
      actorId: options.actorId,
      reason: `milestone ${index} expired`,
      txHash: options.txHash,
    });
  }

  /**
   * Aligns the commitment status with its milestones after one of them
   * settled: EXECUTED once none is open and one was released, EXPIRED once
   * none is open and none was released, and back to TRIGGERED when the
   * milestone under review or approval is no longer open but others are.
   * An EXECUTING commitment is left to the execution hooks.
   */
  async settleMilestones(
    db: Db,
    commitmentId: string,
    options: { actorId: string | null; reason: string; txHash?: string },
  ) {
    const commitment = await db.commitment.findUniqueOrThrow({
      where: { id: commitmentId },
      include: { milestones: { select: { index: true, status: true } } },
    });
    const status = commitment.status;
    if (TERMINAL_STATUSES.includes(status) || status === 'EXECUTING')
      return null;
    if (status === 'DRAFT' || status === 'ACTIVE') return null;
    const outcome = settledOutcome(commitment.milestones.map((m) => m.status));
    const metadata = { reason: options.reason, txHash: options.txHash ?? null };
    if (outcome === 'EXECUTED') {
      await this.transition(db, commitmentId, [status], 'EXECUTED', {
        actorId: options.actorId,
        action: 'commitment.milestones_settled',
        data: { executedAt: new Date() },
        metadata,
      });
      return 'EXECUTED' as const;
    }
    if (outcome === 'EXPIRED') {
      await this.transition(db, commitmentId, [status], 'EXPIRED', {
        actorId: options.actorId,
        action: 'commitment.expired',
        data: { expiredAt: new Date() },
        metadata,
      });
      return 'EXPIRED' as const;
    }
    if (status === 'MIGRATION_SUBMITTED' || status === 'APPROVED') {
      const inFlight = await db.migrationPR.count({
        where: {
          commitmentId,
          reviewStatus:
            status === 'MIGRATION_SUBMITTED' ? 'PENDING_REVIEW' : 'APPROVED',
          executions:
            status === 'APPROVED'
              ? { some: { status: { in: ['PENDING', 'SUBMITTED'] } } }
              : undefined,
        },
      });
      if (inFlight === 0) {
        await this.transition(db, commitmentId, [status], 'TRIGGERED', {
          actorId: options.actorId,
          action: 'commitment.milestone_reopened',
          metadata,
        });
        return 'TRIGGERED' as const;
      }
    }
    return null;
  }
}
