import { Injectable } from '@nestjs/common';
import { AuditService, type Db } from '../../common/audit/audit.service.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { CommitmentsService } from '../commitments/commitments.service.js';
import { ExecutionsService } from '../executions/executions.service.js';
import { NotificationsService } from '../notifications/notifications.service.js';
import { ProjectAccessService } from '../projects/project-access.service.js';
import { ChainClientService } from './chain-client.service.js';
import {
  findLinkedCommitment,
  notLinked,
  setOnchainStatus,
  type HandlerResult,
  type LogContext,
} from './chain-handler-support.js';
import { bytes32ToUuid } from './chain-ids.js';
import { RegistrationVerifierService } from './registration-verifier.service.js';

const TRIGGER_SOURCES = ['Owner', 'Oracle', 'ParentExecuted'] as const;
const DAY_MS = 86_400_000;

/**
 * CommitmentRegistry lifecycle logs: registration (linking), activation,
 * trigger, cancellation, expiry and execution. Idempotent like every handler
 * (see ChainEventHandlersService).
 */
@Injectable()
export class RegistryEventHandlers {
  constructor(
    private readonly prisma: PrismaService,
    private readonly chain: ChainClientService,
    private readonly verifier: RegistrationVerifierService,
    private readonly commitments: CommitmentsService,
    private readonly executions: ExecutionsService,
    private readonly notifications: NotificationsService,
    private readonly access: ProjectAccessService,
    private readonly audit: AuditService,
  ) {}

  async registered(ctx: LogContext): Promise<HandlerResult> {
    const id = BigInt(ctx.event.args.commitmentId);
    const verdict = await this.verifier.verify(id, ctx.blockNumber);
    if (!verdict.ok) {
      const detail = `Registration ${id.toString()} not linked: ${verdict.reasons.join('; ')}`;
      if (verdict.commitment) {
        await this.audit.record(this.prisma.client, {
          actorId: null,
          action: 'commitment.onchain_registration_rejected',
          entityType: 'Commitment',
          entityId: verdict.commitment.id,
          metadata: {
            onchainId: id.toString(),
            txHash: ctx.txHash,
            reasons: verdict.reasons,
          },
        });
      }
      return {
        outcome: 'REJECTED',
        detail,
        commitmentId: verdict.commitment?.id ?? null,
      };
    }
    const { commitment, registration } = verdict;
    return this.prisma.client.$transaction(async (tx) => {
      // Compare-and-set: only an unlinked commitment can be linked.
      const linked = await tx.commitment.updateMany({
        where: { id: commitment.id, onchainId: null },
        data: {
          onchainChainId: this.chain.chainId,
          onchainId: id,
          onchainOwner: registration.owner,
          onchainStatus: 'REGISTERED',
          onchainApprovers: registration.approvers,
          onchainAmount: registration.amount.toString(),
          onchainParentId:
            registration.parentId === 0n ? null : registration.parentId,
          onchainParentMilestone:
            registration.parentId === 0n ? null : registration.parentMilestone,
          onchainRegisteredTxHash: ctx.txHash,
          onchainLinkedAt: new Date(),
        },
      });
      if (linked.count !== 1) {
        return {
          outcome: 'REJECTED' as const,
          detail: 'Commitment was linked to another registration first',
          commitmentId: commitment.id,
        };
      }
      await this.audit.record(tx, {
        actorId: null,
        action: 'commitment.onchain_linked',
        entityType: 'Commitment',
        entityId: commitment.id,
        metadata: {
          chainId: this.chain.chainId,
          onchainId: id.toString(),
          owner: registration.owner,
          txHash: ctx.txHash,
          approvers: registration.approvers,
          parentId: registration.parentId.toString(),
          parentMilestone: registration.parentMilestone,
          milestones: registration.milestones.length,
        },
      });
      return {
        outcome: 'APPLIED' as const,
        detail: `Linked on-chain commitment ${id.toString()}`,
        commitmentId: commitment.id,
      };
    });
  }

  async activated(ctx: LogContext): Promise<HandlerResult> {
    const commitment = await findLinkedCommitment(
      this.prisma,
      this.chain.chainId,
      ctx,
    );
    if (!commitment) return notLinked(ctx);
    return this.prisma.client.$transaction(async (tx) => {
      await setOnchainStatus(tx, commitment.id, ['REGISTERED'], 'ACTIVE');
      let detail = 'On-chain status ACTIVE';
      if (commitment.status === 'DRAFT') {
        await this.commitments.transition(
          tx,
          commitment.id,
          ['DRAFT'],
          'ACTIVE',
          {
            actorId: null,
            action: 'commitment.activated_onchain',
            data: { activatedAt: new Date() },
            metadata: { txHash: ctx.txHash },
          },
        );
        detail += '; off-chain DRAFT → ACTIVE';
      }
      return {
        outcome: 'APPLIED' as const,
        detail,
        commitmentId: commitment.id,
      };
    });
  }

  async triggered(ctx: LogContext): Promise<HandlerResult> {
    const commitment = await findLinkedCommitment(
      this.prisma,
      this.chain.chainId,
      ctx,
    );
    if (!commitment) return notLinked(ctx);
    const source = TRIGGER_SOURCES[Number(ctx.event.args.source)] ?? 'Unknown';
    const expiresAt = new Date(Number(ctx.event.args.expiresAt) * 1000);
    const triggeredAt = new Date(
      expiresAt.getTime() - commitment.deadlineDays * DAY_MS,
    );
    const triggerRef = String(ctx.event.args.triggerRef);
    // Each milestone's own deadline, as the registry set it at trigger time.
    const onchainMilestones = (await this.chain.withTimeout(
      this.chain.registry().getFunction('milestonesOf')(
        BigInt(ctx.event.args.commitmentId),
        {
          blockTag: ctx.blockNumber,
        },
      ),
    )) as { expiresAt: bigint }[];

    return this.prisma.client.$transaction(async (tx) => {
      await setOnchainStatus(
        tx,
        commitment.id,
        ['REGISTERED', 'ACTIVE'],
        'TRIGGERED',
        {
          settlementExpiresAt: expiresAt,
        },
      );
      const details = [
        `On-chain TRIGGERED by ${source}; window ends ${expiresAt.toISOString()}`,
      ];
      const opened = await this.alignMilestones(
        tx,
        commitment.id,
        onchainMilestones,
      );
      if (opened > 0) details.push(`${opened} milestone(s) opened`);
      if (commitment.status === 'ACTIVE') {
        // Reconcile: the sponsor (Owner) or the chain reaction triggered it on-chain.
        const eventId =
          source === 'ParentExecuted' ? null : bytes32ToUuid(triggerRef);
        const event = eventId
          ? await tx.event.findFirst({
              where: { id: eventId, projectId: commitment.upstreamProjectId },
              select: { id: true },
            })
          : null;
        await this.commitments.transition(
          tx,
          commitment.id,
          ['ACTIVE'],
          'TRIGGERED',
          {
            actorId: null,
            action: 'commitment.triggered_onchain',
            data: {
              triggeredAt,
              deadlineAt: expiresAt,
              triggeredByEventId: event?.id ?? null,
            },
            metadata: { txHash: ctx.txHash, source, triggerRef },
          },
        );
        await this.notifications.notify(
          tx,
          await this.access.maintainerUserIds(
            [commitment.downstreamProjectId, commitment.sponsorProjectId],
            tx,
          ),
          {
            type: 'COMMITMENT_TRIGGERED',
            title: `Commitment triggered on-chain: ${commitment.title}`,
            body: `Settlement window ends ${expiresAt.toISOString()}.`,
            entityType: 'Commitment',
            entityId: commitment.id,
          },
        );
        details.push('off-chain ACTIVE → TRIGGERED');
      } else if (
        ['TRIGGERED', 'MIGRATION_SUBMITTED', 'APPROVED'].includes(
          commitment.status,
        )
      ) {
        // The on-chain window is authoritative for settlement.
        await tx.commitment.update({
          where: { id: commitment.id },
          data: { deadlineAt: expiresAt },
        });
        details.push('deadline aligned to the on-chain window');
      }
      return {
        outcome: 'APPLIED' as const,
        detail: details.join('; '),
        commitmentId: commitment.id,
      };
    });
  }

  async cancelledOrExpired(
    ctx: LogContext,
    to: 'CANCELLED' | 'EXPIRED',
  ): Promise<HandlerResult> {
    const commitment = await findLinkedCommitment(
      this.prisma,
      this.chain.chainId,
      ctx,
    );
    if (!commitment) return notLinked(ctx);
    const details: string[] = [`On-chain status ${to}`];

    if (to === 'EXPIRED') {
      // A release can no longer happen; close any unsettled execution.
      const pending = await this.prisma.client.execution.findMany({
        where: {
          commitmentId: commitment.id,
          status: { in: ['PENDING', 'SUBMITTED'] },
        },
      });
      for (const execution of pending) {
        await this.executions.markFailed(
          execution.id,
          `On-chain settlement window expired (tx ${ctx.txHash})`,
        );
        details.push(`execution ${execution.id} FAILED`);
      }
    }

    return this.prisma.client.$transaction(async (tx) => {
      await setOnchainStatus(
        tx,
        commitment.id,
        to === 'CANCELLED' ? ['REGISTERED', 'ACTIVE'] : ['TRIGGERED'],
        to,
      );
      const current = await tx.commitment.findUniqueOrThrow({
        where: { id: commitment.id },
      });
      const from =
        to === 'CANCELLED'
          ? (['DRAFT', 'ACTIVE'] as const)
          : (['TRIGGERED', 'MIGRATION_SUBMITTED', 'APPROVED'] as const);
      if ((from as readonly string[]).includes(current.status)) {
        await this.commitments.transition(
          tx,
          commitment.id,
          [current.status],
          to,
          {
            actorId: null,
            action:
              to === 'CANCELLED'
                ? 'commitment.cancelled_onchain'
                : 'commitment.expired_onchain',
            data:
              to === 'CANCELLED'
                ? { cancelledAt: new Date() }
                : { expiredAt: new Date() },
            metadata: { txHash: ctx.txHash },
          },
        );
        details.push(`off-chain ${current.status} → ${to}`);
      }
      return {
        outcome: 'APPLIED' as const,
        detail: details.join('; '),
        commitmentId: commitment.id,
      };
    });
  }

  /**
   * CommitmentExecuted: every milestone is settled and at least one was
   * released. Emitted by the last release, or by the expiry of the last open
   * milestone after an earlier release.
   */
  async executed(ctx: LogContext): Promise<HandlerResult> {
    const commitment = await findLinkedCommitment(
      this.prisma,
      this.chain.chainId,
      ctx,
    );
    if (!commitment) return notLinked(ctx);
    await this.prisma.client.$transaction((tx) =>
      setOnchainStatus(tx, commitment.id, ['TRIGGERED'], 'EXECUTED'),
    );
    return {
      outcome: 'APPLIED',
      detail: 'On-chain status EXECUTED',
      commitmentId: commitment.id,
    };
  }

  /**
   * Opens pending milestones and sets every open milestone's deadline to the
   * registry's. Returns how many milestones were opened.
   */
  private async alignMilestones(
    tx: Db,
    commitmentId: string,
    onchain: { expiresAt: bigint }[],
  ): Promise<number> {
    let opened = 0;
    for (const [index, m] of onchain.entries()) {
      const deadlineAt = new Date(Number(m.expiresAt) * 1000);
      const open = await tx.milestone.updateMany({
        where: { commitmentId, index, status: 'PENDING' },
        data: { status: 'OPEN', deadlineAt },
      });
      opened += open.count;
      await tx.milestone.updateMany({
        where: { commitmentId, index, status: 'OPEN' },
        data: { deadlineAt },
      });
    }
    return opened;
  }
}
