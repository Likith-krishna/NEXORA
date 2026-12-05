import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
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
import type { Page } from '../../common/validation/schemas.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { ProjectAccessService } from '../projects/project-access.service.js';
import {
  CommitmentLifecycleService,
  type TransitionOptions,
} from './commitment-lifecycle.service.js';
import {
  CommitmentQueriesService,
  withMilestoneAccounting,
  type AccountingRecord,
} from './commitment-queries.service.js';
import {
  CommitmentValidationService,
  type CommitmentValidation,
} from './commitment-validation.service.js';
import type {
  CreateCommitmentDto,
  ListCommitmentsDto,
  UpdateCommitmentDto,
} from './commitments.dto.js';
import { defaultMilestone, type MilestoneTerms } from './milestone-rules.js';

export type { TransitionOptions } from './commitment-lifecycle.service.js';
export type { CommitmentValidation } from './commitment-validation.service.js';

/**
 * WHEN / IF / THEN commitments. Writes (create, update, activate, cancel)
 * live here; validation, the state machine and read models live in their own
 * services, and the methods below delegate to them so callers keep one
 * entry point.
 */
@Injectable()
export class CommitmentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly access: ProjectAccessService,
    private readonly audit: AuditService,
    private readonly validation: CommitmentValidationService,
    private readonly lifecycle: CommitmentLifecycleService,
    private readonly queries: CommitmentQueriesService,
  ) {}

  // ─── Delegates ──────────────────────────────────────────────────────────

  /** Validates terms and references without writing anything. */
  validate(
    dto: CreateCommitmentDto,
    user: AuthUser,
  ): Promise<CommitmentValidation> {
    return this.validation.validate(dto, user);
  }

  /** The milestone plan of a create request (default: one milestone). */
  milestonePlan(dto: CreateCommitmentDto): MilestoneTerms[] {
    return this.validation.milestonePlan(dto);
  }

  list(query: ListCommitmentsDto, user: AuthUser): Promise<Page<unknown>> {
    return this.queries.list(query, user);
  }

  get(id: string) {
    return this.queries.get(id);
  }

  /** The single entry point for status changes (see CommitmentLifecycleService). */
  transition(
    db: Db,
    id: string,
    from: CommitmentStatus[],
    to: CommitmentStatus,
    options: TransitionOptions,
  ): Promise<Commitment> {
    return this.lifecycle.transition(db, id, from, to, options);
  }

  expireOverdue(actor: AuthUser | null, now = new Date()) {
    return this.lifecycle.expireOverdue(actor, now);
  }

  openMilestones(db: Db, commitmentId: string, triggeredAt: Date) {
    return this.lifecycle.openMilestones(db, commitmentId, triggeredAt);
  }

  expireMilestone(
    db: Db,
    commitmentId: string,
    index: number,
    options: { actorId: string | null; at?: Date; txHash?: string },
  ) {
    return this.lifecycle.expireMilestone(db, commitmentId, index, options);
  }

  settleMilestones(
    db: Db,
    commitmentId: string,
    options: { actorId: string | null; reason: string; txHash?: string },
  ) {
    return this.lifecycle.settleMilestones(db, commitmentId, options);
  }

  /** Per-milestone released, refunded and remaining amounts. */
  withAccounting<
    M extends { index: number; amount: Prisma.Decimal; status: string },
  >(milestones: M[], records: AccountingRecord[]) {
    return withMilestoneAccounting(milestones, records);
  }

  // ─── Writes ─────────────────────────────────────────────────────────────

  async create(dto: CreateCommitmentDto, user: AuthUser) {
    await this.access.assertCanManage(dto.sponsorProjectId, user);
    const validation = await this.validate(dto, user);
    if (!validation.valid || !validation.dependencyId) {
      throw new BadRequestException({
        message: 'Commitment is invalid',
        errors: validation.errors,
      });
    }
    const dependencyId = validation.dependencyId;

    return this.prisma.client.$transaction(async (tx) => {
      const commitment = await tx.commitment.create({
        data: {
          title: dto.title,
          description: dto.description,
          sponsorProjectId: dto.sponsorProjectId,
          upstreamProjectId: dto.upstreamProjectId,
          downstreamProjectId: dto.downstreamProjectId,
          dependencyId,
          createdById: user.id,
          triggerEventType: dto.trigger.eventType,
          minSeverity: dto.conditions.minSeverity ?? null,
          requireMajorVersionBump: dto.conditions.requireMajorVersionBump,
          requiredApprovals: dto.conditions.requiredApprovals,
          deadlineDays: dto.conditions.deadlineDays,
          requireFullFunding: dto.conditions.requireFullFunding,
          actionType: dto.action.type,
          amount: dto.action.amount,
          tokenSymbol: dto.action.tokenSymbol,
          tokenAddress: dto.action.tokenAddress,
          recipientAddress: dto.action.recipientAddress,
          milestones: {
            create: this.milestonePlan(dto).map((m, index) => ({
              index,
              title: m.title,
              amount: m.amount,
              deadlineDays: m.deadlineDays,
              requiredApprovals: m.requiredApprovals,
            })),
          },
        },
      });
      await this.audit.record(tx, {
        actorId: user.id,
        action: 'commitment.created',
        entityType: 'Commitment',
        entityId: commitment.id,
        metadata: {
          summary: validation.summary,
          warnings: validation.warnings,
        },
      });
      return {
        ...commitment,
        summary: validation.summary,
        warnings: validation.warnings,
      };
    });
  }

  async update(id: string, dto: UpdateCommitmentDto, user: AuthUser) {
    const current = await this.getRaw(id);
    await this.access.assertCanManage(current.sponsorProjectId, user);
    if (current.status !== 'DRAFT')
      throw new ConflictException('Only DRAFT commitments can be edited');
    if (current.onchainId !== null)
      throw new ConflictException(
        'This commitment is registered on-chain; its terms can no longer change',
      );

    const merged: CreateCommitmentDto = {
      title: dto.title ?? current.title,
      description:
        (dto.description === undefined
          ? current.description
          : dto.description) ?? undefined,
      sponsorProjectId: current.sponsorProjectId,
      upstreamProjectId: current.upstreamProjectId,
      downstreamProjectId: current.downstreamProjectId,
      trigger: {
        eventType: dto.trigger?.eventType ?? current.triggerEventType,
      },
      conditions: {
        minSeverity:
          dto.conditions?.minSeverity === undefined
            ? current.minSeverity
            : dto.conditions.minSeverity,
        requireMajorVersionBump:
          dto.conditions?.requireMajorVersionBump ??
          current.requireMajorVersionBump,
        requiredApprovals:
          dto.conditions?.requiredApprovals ?? current.requiredApprovals,
        deadlineDays: dto.conditions?.deadlineDays ?? current.deadlineDays,
        requireFullFunding:
          dto.conditions?.requireFullFunding ?? current.requireFullFunding,
      },
      action: {
        type: dto.action?.type ?? current.actionType,
        amount: dto.action?.amount ?? current.amount.toString(),
        tokenSymbol: dto.action?.tokenSymbol ?? current.tokenSymbol,
        tokenAddress:
          dto.action?.tokenAddress ?? current.tokenAddress ?? undefined,
        recipientAddress:
          dto.action?.recipientAddress ?? current.recipientAddress ?? undefined,
      },
    };
    const existing = await this.prisma.client.milestone.findMany({
      where: { commitmentId: id },
      orderBy: { index: 'asc' },
    });
    // A single-milestone commitment keeps following the commitment terms;
    // a multi-milestone plan changes only when a new plan is sent.
    merged.milestones =
      dto.milestones ??
      (existing.length > 1
        ? existing.map((m) => ({
            title: m.title,
            amount: m.amount.toFixed(),
            deadlineDays: m.deadlineDays,
            requiredApprovals: m.requiredApprovals,
          }))
        : [
            {
              ...defaultMilestone({
                amount: merged.action.amount,
                deadlineDays: merged.conditions.deadlineDays,
                requiredApprovals: merged.conditions.requiredApprovals,
              }),
              title: existing[0]?.title ?? 'Full migration',
            },
          ]);
    const validation = await this.validate(merged, user);
    if (!validation.valid)
      throw new BadRequestException({
        message: 'Commitment is invalid',
        errors: validation.errors,
      });

    return this.prisma.client.$transaction(async (tx) => {
      const result = await tx.commitment.updateMany({
        where: { id, status: 'DRAFT' },
        data: {
          title: merged.title,
          description: merged.description ?? null,
          triggerEventType: merged.trigger.eventType,
          minSeverity: merged.conditions.minSeverity ?? null,
          requireMajorVersionBump: merged.conditions.requireMajorVersionBump,
          requiredApprovals: merged.conditions.requiredApprovals,
          deadlineDays: merged.conditions.deadlineDays,
          requireFullFunding: merged.conditions.requireFullFunding,
          amount: merged.action.amount,
          tokenSymbol: merged.action.tokenSymbol,
          tokenAddress: merged.action.tokenAddress ?? null,
          recipientAddress: merged.action.recipientAddress ?? null,
        },
      });
      if (result.count !== 1)
        throw new ConflictException(
          'Commitment changed concurrently; reload and retry',
        );
      await tx.milestone.deleteMany({ where: { commitmentId: id } });
      await tx.milestone.createMany({
        data: merged.milestones!.map((m, index) => ({
          commitmentId: id,
          index,
          title: m.title,
          amount: m.amount,
          deadlineDays: m.deadlineDays,
          requiredApprovals: m.requiredApprovals,
        })),
      });
      await this.audit.record(tx, {
        actorId: user.id,
        action: 'commitment.updated',
        entityType: 'Commitment',
        entityId: id,
        metadata: { fields: Object.keys(dto) },
      });
      return tx.commitment.findUniqueOrThrow({ where: { id } });
    });
  }

  async getRaw(id: string, db?: Db): Promise<Commitment> {
    const commitment = await (db ?? this.prisma.client).commitment.findUnique({
      where: { id },
    });
    if (!commitment) throw new NotFoundException(`Commitment ${id} not found`);
    return commitment;
  }

  async activate(id: string, user: AuthUser) {
    const commitment = await this.getRaw(id);
    await this.access.assertCanManage(commitment.sponsorProjectId, user);
    // Re-check references: projects may have been archived since drafting.
    const projects = await this.prisma.client.project.count({
      where: {
        id: {
          in: [
            commitment.sponsorProjectId,
            commitment.upstreamProjectId,
            commitment.downstreamProjectId,
          ],
        },
        status: 'ACTIVE',
      },
    });
    const distinct = new Set([
      commitment.sponsorProjectId,
      commitment.upstreamProjectId,
      commitment.downstreamProjectId,
    ]).size;
    if (projects !== distinct)
      throw new ConflictException(
        'All projects of the commitment must be active',
      );
    return this.prisma.client.$transaction((tx) =>
      this.transition(tx, id, ['DRAFT'], 'ACTIVE', {
        actorId: user.id,
        action: 'commitment.activated',
        data: { activatedAt: new Date() },
      }),
    );
  }

  async cancel(id: string, user: AuthUser) {
    const commitment = await this.getRaw(id);
    await this.access.assertCanManage(commitment.sponsorProjectId, user, {
      requireActive: false,
    });
    if (commitment.onchainId !== null)
      // Escrowed funds are refunded only by the contract; the listener
      // records the cancellation once the sponsor's transaction is final.
      throw new ConflictException(
        'This commitment is registered on-chain: cancel it from the sponsor wallet',
      );
    return this.prisma.client.$transaction((tx) =>
      this.transition(tx, id, ['DRAFT', 'ACTIVE'], 'CANCELLED', {
        actorId: user.id,
        action: 'commitment.cancelled',
        data: { cancelledAt: new Date() },
      }),
    );
  }

  assertSponsorAccess(commitment: Commitment, user: AuthUser) {
    return this.access
      .assertCanManage(commitment.sponsorProjectId, user, {
        requireActive: false,
      })
      .catch((error) => {
        if (error instanceof ForbiddenException)
          throw new ForbiddenException(
            'Only sponsor project maintainers can do this',
          );
        throw error;
      });
  }
}
