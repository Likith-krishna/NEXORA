import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client.js';
import type { AuthUser } from '../../common/auth/auth-user.js';
import type { Page } from '../../common/validation/schemas.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { describeCommitment } from './commitment-rules.js';
import type { ListCommitmentsDto } from './commitments.dto.js';

/** The public fields of a project embedded in commitment responses. */
export const projectSummary = {
  id: true,
  name: true,
  githubFullName: true,
  payoutAddress: true,
  status: true,
} as const;

export interface AccountingRecord {
  type: string;
  status: string;
  amount: Prisma.Decimal;
  milestoneIndex: number | null;
}

/**
 * Per-milestone released and refunded amounts from confirmed escrow
 * records only, with the remaining allocation.
 */
export function withMilestoneAccounting<
  M extends { index: number; amount: Prisma.Decimal; status: string },
>(milestones: M[], records: AccountingRecord[]) {
  return milestones.map((m) => {
    const sum = (type: string) =>
      records
        .filter(
          (r) =>
            r.status === 'CONFIRMED' &&
            r.type === type &&
            r.milestoneIndex === m.index,
        )
        .reduce((acc, r) => acc.plus(r.amount), new Prisma.Decimal(0));
    const released = sum('RELEASE');
    const refunded = sum('REFUND');
    return {
      ...m,
      releasedAmount: released.toFixed(),
      refundedAmount: refunded.toFixed(),
      /** Allocation not yet released or refunded. */
      remainingAmount: m.amount.minus(released).minus(refunded).toFixed(),
    };
  });
}

/** Read models: commitment lists and the full commitment detail. */
@Injectable()
export class CommitmentQueriesService {
  constructor(private readonly prisma: PrismaService) {}

  async list(
    query: ListCommitmentsDto,
    user: AuthUser,
  ): Promise<Page<unknown>> {
    let mine: Prisma.CommitmentWhereInput = {};
    if (query.mine) {
      const projectIds = (
        await this.prisma.client.maintainer.findMany({
          where: { userId: user.id },
          select: { projectId: true },
        })
      ).map((m) => m.projectId);
      mine = {
        OR: [
          { sponsorProjectId: { in: projectIds } },
          { upstreamProjectId: { in: projectIds } },
          { downstreamProjectId: { in: projectIds } },
        ],
      };
    }
    const where: Prisma.CommitmentWhereInput = {
      AND: [mine],
      ...(query.status ? { status: query.status } : {}),
      ...(query.fundingStatus ? { fundingStatus: query.fundingStatus } : {}),
      ...(query.projectId
        ? query.role === 'sponsor'
          ? { sponsorProjectId: query.projectId }
          : query.role === 'upstream'
            ? { upstreamProjectId: query.projectId }
            : query.role === 'downstream'
              ? { downstreamProjectId: query.projectId }
              : {
                  OR: [
                    { sponsorProjectId: query.projectId },
                    { upstreamProjectId: query.projectId },
                    { downstreamProjectId: query.projectId },
                  ],
                }
        : {}),
    };
    const db = this.prisma.client;
    const [items, total] = await db.$transaction([
      db.commitment.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: query.skip,
        take: query.take,
        include: {
          sponsorProject: { select: projectSummary },
          upstreamProject: { select: projectSummary },
          downstreamProject: { select: projectSummary },
          milestones: {
            orderBy: { index: 'asc' },
            select: {
              index: true,
              title: true,
              amount: true,
              requiredApprovals: true,
              status: true,
              deadlineAt: true,
            },
          },
        },
      }),
      db.commitment.count({ where }),
    ]);
    return { items, total, skip: query.skip, take: query.take };
  }

  async get(id: string) {
    const commitment = await this.prisma.client.commitment.findUnique({
      where: { id },
      include: {
        sponsorProject: { select: projectSummary },
        upstreamProject: { select: projectSummary },
        downstreamProject: { select: projectSummary },
        triggeredByEvent: {
          select: {
            id: true,
            type: true,
            severity: true,
            title: true,
            version: true,
            occurredAt: true,
          },
        },
        escrowRecords: { orderBy: { createdAt: 'asc' } },
        migrations: {
          orderBy: { createdAt: 'asc' },
          include: { approvals: true },
        },
        executions: { orderBy: { createdAt: 'asc' } },
        milestones: { orderBy: { index: 'asc' } },
      },
    });
    if (!commitment) throw new NotFoundException(`Commitment ${id} not found`);
    return {
      ...commitment,
      milestones: withMilestoneAccounting(
        commitment.milestones,
        commitment.escrowRecords,
      ),
      summary: describeCommitment({
        ...commitment,
        upstreamName: commitment.upstreamProject.name,
        downstreamName: commitment.downstreamProject.name,
      }),
    };
  }
}
