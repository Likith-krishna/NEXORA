import { Injectable } from '@nestjs/common';
import type { Commitment } from '../../generated/prisma/client.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { CommitmentsService } from '../commitments/commitments.service.js';
import { EscrowService } from '../escrow/escrow.service.js';
import { ExecutionsService } from '../executions/executions.service.js';
import { ChainClientService } from './chain-client.service.js';
import {
  checkTokenAndParty,
  findLinkedCommitment,
  notLinked,
  type HandlerResult,
  type LogContext,
} from './chain-handler-support.js';
import { fromBaseUnits, lower } from './chain-ids.js';

/**
 * Per-milestone logs: MilestoneReleased, MilestoneExpired and
 * MilestoneRefunded. Idempotent like every handler (see
 * ChainEventHandlersService).
 */
@Injectable()
export class MilestoneEventHandlers {
  constructor(
    private readonly prisma: PrismaService,
    private readonly chain: ChainClientService,
    private readonly commitments: CommitmentsService,
    private readonly escrow: EscrowService,
    private readonly executions: ExecutionsService,
  ) {}

  /**
   * The registry's record of a milestone release. The payment itself is
   * recorded from FundsReleased in the same receipt; this marks the
   * milestone, so a later read never sees it open.
   */
  async milestoneReleased(ctx: LogContext): Promise<HandlerResult> {
    const commitment = await findLinkedCommitment(
      this.prisma,
      this.chain.chainId,
      ctx,
    );
    if (!commitment) return notLinked(ctx);
    const index = Number(ctx.event.args.milestoneIndex);
    const ref = String(ctx.event.args.executionRef);
    const hasPayment = ctx.receipt.logs.some((log) => {
      if (lower(log.address) !== this.chain.escrowAddress) return false;
      const parsed = ctx.parse(log);
      return (
        parsed?.name === 'FundsReleased' &&
        BigInt(parsed.args.commitmentId) === commitment.onchainId &&
        Number(parsed.args.milestoneIndex) === index
      );
    });
    if (!hasPayment)
      return {
        outcome: 'REJECTED',
        detail: `MilestoneReleased for milestone ${index} without a FundsReleased in the same transaction`,
        commitmentId: commitment.id,
      };
    const updated = await this.prisma.client.milestone.updateMany({
      where: {
        commitmentId: commitment.id,
        index,
        status: { in: ['PENDING', 'OPEN'] },
      },
      data: { status: 'RELEASED', releasedAt: new Date(), executionRef: ref },
    });
    return {
      outcome: 'APPLIED',
      detail:
        updated.count === 1
          ? `Milestone ${index} RELEASED (ref ${ref})`
          : `Milestone ${index} already settled`,
      commitmentId: commitment.id,
    };
  }

  async milestoneExpired(ctx: LogContext): Promise<HandlerResult> {
    const commitment = await findLinkedCommitment(
      this.prisma,
      this.chain.chainId,
      ctx,
    );
    if (!commitment) return notLinked(ctx);
    const index = Number(ctx.event.args.milestoneIndex);
    const details = [`Milestone ${index} EXPIRED on-chain`];
    // A release of this milestone can no longer happen.
    const open = await this.prisma.client.execution.findMany({
      where: {
        commitmentId: commitment.id,
        milestoneIndex: index,
        status: { in: ['PENDING', 'SUBMITTED'] },
      },
    });
    for (const execution of open) {
      await this.executions.markFailed(
        execution.id,
        `Milestone ${index} expired on-chain (tx ${ctx.txHash})`,
      );
      details.push(`execution ${execution.id} FAILED`);
    }
    const settled = await this.prisma.client.$transaction(async (tx) => {
      const outcome = await this.commitments.expireMilestone(
        tx,
        commitment.id,
        index,
        { actorId: null, txHash: ctx.txHash },
      );
      await this.escrow.recomputeFunding(tx, commitment.id);
      return outcome;
    });
    if (settled) details.push(`off-chain commitment → ${settled}`);
    return {
      outcome: 'APPLIED',
      detail: details.join('; '),
      commitmentId: commitment.id,
    };
  }

  /** One milestone's share of a refund: the confirmed REFUND record. */
  async milestoneRefunded(ctx: LogContext): Promise<HandlerResult> {
    const commitment = await findLinkedCommitment(
      this.prisma,
      this.chain.chainId,
      ctx,
    );
    if (!commitment) return notLinked(ctx);
    const index = Number(ctx.event.args.milestoneIndex);
    const refund = this.refundLog(ctx, commitment);
    if (!refund || !commitment.tokenAddress || !commitment.onchainOwner)
      return {
        outcome: 'REJECTED',
        detail:
          'MilestoneRefunded without a FundsRefunded in the same transaction',
        commitmentId: commitment.id,
      };
    const problems = checkTokenAndParty(
      commitment,
      lower(refund.args.token),
      lower(refund.args.owner),
      'refund recipient',
    );
    if (problems)
      return {
        outcome: 'REJECTED',
        detail: problems,
        commitmentId: commitment.id,
      };
    const decimals = await this.chain.tokenDecimals(commitment.tokenAddress);
    const human = fromBaseUnits(BigInt(ctx.event.args.amount), decimals);
    const { created } = await this.prisma.client.$transaction((tx) =>
      this.escrow.createConfirmedFromChain(tx, {
        commitmentId: commitment.id,
        type: 'REFUND',
        amount: human,
        tokenAddress: commitment.tokenAddress!,
        fromAddress: this.chain.escrowAddress,
        toAddress: commitment.onchainOwner!,
        chainId: this.chain.chainId,
        txHash: ctx.txHash,
        logIndex: ctx.logIndex,
        blockNumber: BigInt(ctx.blockNumber),
        milestoneIndex: index,
      }),
    );
    return {
      outcome: 'APPLIED',
      detail: created
        ? `Recorded refund of ${human} ${commitment.tokenSymbol} for milestone ${index}`
        : 'Refund already recorded',
      commitmentId: commitment.id,
    };
  }

  /** The FundsRefunded log of this commitment in the same receipt. */
  private refundLog(ctx: LogContext, commitment: Commitment) {
    for (const log of ctx.receipt.logs) {
      if (lower(log.address) !== this.chain.escrowAddress) continue;
      const parsed = ctx.parse(log);
      if (
        parsed?.name === 'FundsRefunded' &&
        BigInt(parsed.args.commitmentId) === commitment.onchainId
      )
        return parsed;
    }
    return null;
  }
}
