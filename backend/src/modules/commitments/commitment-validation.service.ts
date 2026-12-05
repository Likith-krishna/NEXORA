import { Injectable } from '@nestjs/common';
import type { AuthUser } from '../../common/auth/auth-user.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { ProjectAccessService } from '../projects/project-access.service.js';
import {
  describeCommitment,
  validateCommitmentTerms,
} from './commitment-rules.js';
import { projectSummary } from './commitment-queries.service.js';
import type { CreateCommitmentDto } from './commitments.dto.js';
import {
  defaultMilestone,
  validateMilestonePlan,
  type MilestoneTerms,
} from './milestone-rules.js';

export interface CommitmentValidation {
  valid: boolean;
  errors: string[];
  warnings: string[];
  dependencyId: string | null;
  summary: string | null;
}

/**
 * Validation of commitment terms and references (projects, dependency,
 * maintainership, reviewers, duplicates). Reads only; never writes.
 */
@Injectable()
export class CommitmentValidationService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly access: ProjectAccessService,
  ) {}

  /** Validates terms and references without writing anything. */
  async validate(
    dto: CreateCommitmentDto,
    user: AuthUser,
  ): Promise<CommitmentValidation> {
    const db = this.prisma.client;
    const errors = validateCommitmentTerms({
      sponsorProjectId: dto.sponsorProjectId,
      upstreamProjectId: dto.upstreamProjectId,
      downstreamProjectId: dto.downstreamProjectId,
      triggerEventType: dto.trigger.eventType,
      minSeverity: dto.conditions.minSeverity,
      requireMajorVersionBump: dto.conditions.requireMajorVersionBump,
      requiredApprovals: dto.conditions.requiredApprovals,
      deadlineDays: dto.conditions.deadlineDays,
      requireFullFunding: dto.conditions.requireFullFunding,
    });
    errors.push(
      ...validateMilestonePlan(this.milestonePlan(dto), {
        amount: dto.action.amount,
        deadlineDays: dto.conditions.deadlineDays,
        requiredApprovals: dto.conditions.requiredApprovals,
      }),
    );
    const warnings: string[] = [];

    const ids = [
      ...new Set([
        dto.sponsorProjectId,
        dto.upstreamProjectId,
        dto.downstreamProjectId,
      ]),
    ];
    const projects = await db.project.findMany({
      where: { id: { in: ids } },
      select: projectSummary,
    });
    const byId = new Map(projects.map((p) => [p.id, p]));
    for (const [label, id] of [
      ['sponsor', dto.sponsorProjectId],
      ['upstream', dto.upstreamProjectId],
      ['downstream', dto.downstreamProjectId],
    ] as const) {
      const project = byId.get(id);
      if (!project) errors.push(`${label} project ${id} does not exist`);
      else if (project.status !== 'ACTIVE')
        errors.push(`${label} project ${project.githubFullName} is archived`);
    }

    if (user.role !== 'ADMIN' && byId.has(dto.sponsorProjectId)) {
      if (!(await this.access.isMaintainer(dto.sponsorProjectId, user.id))) {
        errors.push('you must be a maintainer of the sponsor project');
      }
    }

    const dependency = await db.dependency.findUnique({
      where: {
        upstreamProjectId_downstreamProjectId: {
          upstreamProjectId: dto.upstreamProjectId,
          downstreamProjectId: dto.downstreamProjectId,
        },
      },
      select: { id: true },
    });
    if (
      !dependency &&
      byId.has(dto.upstreamProjectId) &&
      byId.has(dto.downstreamProjectId)
    ) {
      errors.push(
        'the downstream project does not declare a direct dependency on the upstream project',
      );
    }

    const downstream = byId.get(dto.downstreamProjectId);
    if (
      downstream &&
      !dto.action.recipientAddress &&
      !downstream.payoutAddress
    ) {
      warnings.push(
        'no recipientAddress given and the downstream project has no payoutAddress; set one before execution',
      );
    }

    const reviewers = await this.eligibleReviewerCount(
      dto.upstreamProjectId,
      dto.sponsorProjectId,
      dto.downstreamProjectId,
    );
    if (reviewers < dto.conditions.requiredApprovals) {
      warnings.push(
        `only ${reviewers} eligible reviewer(s) (maintainers of the upstream or sponsor project who do not maintain the downstream project) for ${dto.conditions.requiredApprovals} required approval(s)`,
      );
    }

    if (dependency) {
      const duplicate = await db.commitment.count({
        where: {
          dependencyId: dependency.id,
          sponsorProjectId: dto.sponsorProjectId,
          triggerEventType: dto.trigger.eventType,
          status: {
            in: ['DRAFT', 'ACTIVE', 'TRIGGERED', 'MIGRATION_SUBMITTED'],
          },
        },
      });
      if (duplicate > 0)
        warnings.push(
          'the sponsor already has an open commitment with the same trigger on this dependency',
        );
    }

    const upstream = byId.get(dto.upstreamProjectId);
    return {
      valid: errors.length === 0,
      errors,
      warnings,
      dependencyId: dependency?.id ?? null,
      summary:
        upstream && downstream
          ? describeCommitment({
              triggerEventType: dto.trigger.eventType,
              minSeverity: dto.conditions.minSeverity ?? null,
              requireMajorVersionBump: dto.conditions.requireMajorVersionBump,
              requiredApprovals: dto.conditions.requiredApprovals,
              deadlineDays: dto.conditions.deadlineDays,
              requireFullFunding: dto.conditions.requireFullFunding,
              amount: dto.action.amount,
              tokenSymbol: dto.action.tokenSymbol,
              upstreamName: upstream.name,
              downstreamName: downstream.name,
            })
          : null,
    };
  }

  /** The milestone plan of a create request (default: one milestone). */
  milestonePlan(dto: CreateCommitmentDto): MilestoneTerms[] {
    return (
      dto.milestones ?? [
        defaultMilestone({
          amount: dto.action.amount,
          deadlineDays: dto.conditions.deadlineDays,
          requiredApprovals: dto.conditions.requiredApprovals,
        }),
      ]
    );
  }

  private async eligibleReviewerCount(
    upstreamId: string,
    sponsorId: string,
    downstreamId: string,
  ): Promise<number> {
    const db = this.prisma.client;
    const reviewers = await db.maintainer.findMany({
      where: { projectId: { in: [upstreamId, sponsorId] } },
      select: { userId: true },
    });
    const downstream = new Set(
      (
        await db.maintainer.findMany({
          where: { projectId: downstreamId },
          select: { userId: true },
        })
      ).map((m) => m.userId),
    );
    return new Set(
      reviewers.map((r) => r.userId).filter((id) => !downstream.has(id)),
    ).size;
  }
}
