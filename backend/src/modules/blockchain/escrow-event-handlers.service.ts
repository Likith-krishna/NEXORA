import { Injectable, Logger } from '@nestjs/common';
import { AuditService, type Db } from '../../common/audit/audit.service.js';
import { PrismaService } from '../../prisma/prisma.service.js';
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
import {
  bytes32ToUuid,
  fromBaseUnits,
  lower,
  toBaseUnits,
} from './chain-ids.js';

/**
 * EscrowManager money logs: deposits, the fully-funded marker, releases and
 * whole-commitment refunds. Idempotent like every handler (see
 * ChainEventHandlersService).
 */
@Injectable()
export class EscrowEventHandlers {
  private readonly logger = new Logger(EscrowEventHandlers.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly chain: ChainClientService,
    private readonly escrow: EscrowService,
    private readonly executions: ExecutionsService,
    private readonly audit: AuditService,
  ) {}

  async deposited(ctx: LogContext): Promise<HandlerResult> {
    const commitment = await findLinkedCommitment(
      this.prisma,
      this.chain.chainId,
      ctx,
    );
    if (!commitment) return notLinked(ctx);
    const { from, token, amount, heldBalance } = ctx.event.args;
    const problems = checkTokenAndParty(
      commitment,
      lower(token),
      lower(from),
      'depositor',
    );
    if (problems)
      return {
        outcome: 'REJECTED',
        detail: problems,
        commitmentId: commitment.id,
      };

    const decimals = await this.chain.tokenDecimals(lower(token));
    const human = fromBaseUnits(BigInt(amount), decimals);
    const result = await this.prisma.client.$transaction(async (tx) => {
      const pending = await tx.escrowRecord.findFirst({
        where: {
          txHash: ctx.txHash,
          logIndex: null,
          type: 'DEPOSIT',
          status: 'PENDING_CONFIRMATION',
        },
      });
      if (
        pending &&
        pending.commitmentId === commitment.id &&
        pending.amount.eq(human)
      ) {
        await this.escrow.confirmRecord(
          pending.id,
          { blockNumber: BigInt(ctx.blockNumber), logIndex: ctx.logIndex },
          tx,
        );
        return `Confirmed API-recorded deposit ${pending.id} (${human} ${commitment.tokenSymbol})`;
      }
      const { created } = await this.escrow.createConfirmedFromChain(tx, {
        commitmentId: commitment.id,
        type: 'DEPOSIT',
        amount: human,
        tokenAddress: lower(token),
        fromAddress: lower(from),
        toAddress: this.chain.escrowAddress,
        chainId: this.chain.chainId,
        txHash: ctx.txHash,
        logIndex: ctx.logIndex,
        blockNumber: BigInt(ctx.blockNumber),
      });
      const notes = [
        created
          ? `Recorded deposit of ${human} ${commitment.tokenSymbol}`
          : 'Deposit already recorded',
      ];
      if (
        pending &&
        !(await this.receiptHasMatchingDeposit(tx, ctx, pending))
      ) {
        await this.escrow.failRecord(
          tx,
          pending.id,
          `Transaction ${ctx.txHash} deposited ${human} to on-chain commitment ${commitment.onchainId?.toString()}, which does not match this record`,
        );
        notes.push(`API-recorded deposit ${pending.id} FAILED (mismatch)`);
      }
      return notes.join('; ');
    });

    const consistency = await this.heldConsistency(
      commitment.id,
      BigInt(heldBalance),
      decimals,
    );
    return {
      outcome: 'APPLIED',
      detail: consistency ? `${result}; ${consistency}` : result,
      commitmentId: commitment.id,
    };
  }

  async escrowFunded(ctx: LogContext): Promise<HandlerResult> {
    const commitment = await findLinkedCommitment(
      this.prisma,
      this.chain.chainId,
      ctx,
    );
    if (!commitment) return notLinked(ctx);
    const current = await this.prisma.client.commitment.findUniqueOrThrow({
      where: { id: commitment.id },
      select: { fundingStatus: true },
    });
    return {
      outcome: 'IGNORED',
      detail:
        current.fundingStatus === 'FUNDED'
          ? 'Consistent: commitment is FUNDED from confirmed deposits'
          : `Inconsistent: chain reports fully funded, database reports ${current.fundingStatus}`,
      commitmentId: commitment.id,
    };
  }

  async fundsReleased(ctx: LogContext): Promise<HandlerResult> {
    const commitment = await findLinkedCommitment(
      this.prisma,
      this.chain.chainId,
      ctx,
    );
    if (!commitment) return notLinked(ctx);
    const { migrationRef, recipient, token, amount } = ctx.event.args;
    const milestoneIndex = Number(ctx.event.args.milestoneIndex);
    const problems = checkTokenAndParty(
      commitment,
      lower(token),
      null,
      'recipient',
    );
    if (problems)
      return {
        outcome: 'REJECTED',
        detail: problems,
        commitmentId: commitment.id,
      };
    const milestone = await this.prisma.client.milestone.findUnique({
      where: {
        commitmentId_index: {
          commitmentId: commitment.id,
          index: milestoneIndex,
        },
      },
    });
    if (!milestone)
      return {
        outcome: 'REJECTED',
        detail: `The commitment has no milestone ${milestoneIndex}`,
        commitmentId: commitment.id,
      };
    const decimals = await this.chain.tokenDecimals(lower(token));
    const expected = toBaseUnits(milestone.amount.toFixed(), decimals);
    if (expected !== BigInt(amount)) {
      return {
        outcome: 'REJECTED',
        detail: `Released amount ${BigInt(amount).toString()} differs from milestone ${milestoneIndex}'s ${expected.toString()}`,
        commitmentId: commitment.id,
      };
    }
    const human = fromBaseUnits(BigInt(amount), decimals);
    const migrationPrId = bytes32ToUuid(String(migrationRef));
    const details: string[] = [];

    // 1. The money moved: record it and the milestone first.
    await this.prisma.client.$transaction(async (tx) => {
      await tx.milestone.updateMany({
        where: { id: milestone.id, status: { in: ['PENDING', 'OPEN'] } },
        data: {
          status: 'RELEASED',
          releasedAt: new Date(),
          executionRef: String(migrationRef),
        },
      });
      const { created } = await this.escrow.createConfirmedFromChain(tx, {
        commitmentId: commitment.id,
        type: 'RELEASE',
        amount: human,
        tokenAddress: lower(token),
        fromAddress: this.chain.escrowAddress,
        toAddress: lower(recipient),
        chainId: this.chain.chainId,
        txHash: ctx.txHash,
        logIndex: ctx.logIndex,
        blockNumber: BigInt(ctx.blockNumber),
        milestoneIndex,
      });
      details.push(
        created
          ? `Recorded release of ${human} ${commitment.tokenSymbol} for milestone ${milestoneIndex}`
          : 'Release already recorded',
      );
    });

    // 2. Settle the execution (each hook is a compare-and-set transition).
    const execution = migrationPrId
      ? await this.prisma.client.execution.findFirst({
          where: {
            commitmentId: commitment.id,
            migrationPrId,
            milestoneIndex,
            status: { not: 'FAILED' },
          },
          orderBy: { createdAt: 'desc' },
        })
      : null;
    if (!execution) {
      details.push(
        `No open execution for migration ${migrationPrId ?? String(migrationRef)}; funds were released on-chain and need manual reconciliation`,
      );
      await this.audit.record(this.prisma.client, {
        actorId: null,
        action: 'commitment.release_unmatched',
        entityType: 'Commitment',
        entityId: commitment.id,
        metadata: {
          txHash: ctx.txHash,
          migrationRef: String(migrationRef),
          milestoneIndex,
        },
      });
      return {
        outcome: 'APPLIED',
        detail: details.join('; '),
        commitmentId: commitment.id,
      };
    }
    if (execution.status === 'PENDING') {
      await this.executions.markSubmitted(execution.id, ctx.txHash);
      details.push(`execution ${execution.id} SUBMITTED`);
    }
    if (execution.status !== 'CONFIRMED') {
      const { reaction } = await this.executions.markConfirmed(execution.id, {
        blockNumber: BigInt(ctx.blockNumber),
        txHash: ctx.txHash,
      });
      details.push(
        `execution ${execution.id} CONFIRMED; chain reaction triggered ${reaction.triggeredCommitmentIds.length} commitment(s)`,
      );
    }
    return {
      outcome: 'APPLIED',
      detail: details.join('; '),
      commitmentId: commitment.id,
    };
  }

  async fundsRefunded(ctx: LogContext): Promise<HandlerResult> {
    const commitment = await findLinkedCommitment(
      this.prisma,
      this.chain.chainId,
      ctx,
    );
    if (!commitment) return notLinked(ctx);
    const { owner, token, amount, reason } = ctx.event.args;
    const problems = checkTokenAndParty(
      commitment,
      lower(token),
      lower(owner),
      'refund recipient',
    );
    if (problems)
      return {
        outcome: 'REJECTED',
        detail: problems,
        commitmentId: commitment.id,
      };
    const decimals = await this.chain.tokenDecimals(lower(token));
    const human = fromBaseUnits(BigInt(amount), decimals);
    const to = Number(reason) === 0 ? 'CANCELLED' : 'EXPIRED';
    // An expiry refund is attributed per milestone by MilestoneRefunded logs
    // in the same receipt; those are the records. Check they add up.
    const parts = ctx.receipt.logs
      .filter((log) => lower(log.address) === this.chain.escrowAddress)
      .map((log) => ctx.parse(log))
      .filter(
        (p) =>
          p?.name === 'MilestoneRefunded' &&
          BigInt(p.args.commitmentId) === commitment.onchainId,
      );
    if (parts.length > 0) {
      const sum = parts.reduce((acc, p) => acc + BigInt(p!.args.amount), 0n);
      return {
        outcome: sum === BigInt(amount) ? 'IGNORED' : 'REJECTED',
        detail:
          sum === BigInt(amount)
            ? `Refund of ${human} ${commitment.tokenSymbol} (${to}) recorded per milestone`
            : `Milestone refunds add up to ${sum.toString()}, not ${BigInt(amount).toString()}`,
        commitmentId: commitment.id,
      };
    }
    await this.prisma.client.$transaction(async (tx) => {
      await this.escrow.createConfirmedFromChain(tx, {
        commitmentId: commitment.id,
        type: 'REFUND',
        amount: human,
        tokenAddress: lower(token),
        fromAddress: this.chain.escrowAddress,
        toAddress: lower(owner),
        chainId: this.chain.chainId,
        txHash: ctx.txHash,
        logIndex: ctx.logIndex,
        blockNumber: BigInt(ctx.blockNumber),
      });
    });
    // refund() may expire the commitment in the same transaction; the
    // CommitmentExpired / CommitmentCancelled logs reconcile the status.
    return {
      outcome: 'APPLIED',
      detail: `Recorded refund of ${human} ${commitment.tokenSymbol} (${to})`,
      commitmentId: commitment.id,
    };
  }

  /**
   * Whether another Deposited log in the same receipt belongs to the API
   * record's commitment, in which case that log will confirm it instead.
   */
  private async receiptHasMatchingDeposit(
    tx: Db,
    ctx: LogContext,
    pending: { commitmentId: string },
  ): Promise<boolean> {
    const owner = await tx.commitment.findUnique({
      where: { id: pending.commitmentId },
      select: { onchainId: true },
    });
    if (owner?.onchainId == null) return false;
    return ctx.receipt.logs.some((log) => {
      if (log.index === ctx.logIndex) return false;
      if (lower(log.address) !== this.chain.escrowAddress) return false;
      const parsed = ctx.parse(log);
      return (
        parsed?.name === 'Deposited' &&
        BigInt(parsed.args.commitmentId) === owner.onchainId
      );
    });
  }

  private async heldConsistency(
    commitmentId: string,
    heldBalance: bigint,
    decimals: number,
  ): Promise<string | null> {
    const current = await this.prisma.client.commitment.findUniqueOrThrow({
      where: { id: commitmentId },
      select: { fundedAmount: true },
    });
    const onchain = fromBaseUnits(heldBalance, decimals);
    if (current.fundedAmount.eq(onchain)) return null;
    this.logger.warn(
      `Commitment ${commitmentId}: database holds ${current.fundedAmount.toString()}, chain holds ${onchain}`,
    );
    return `Inconsistent: database holds ${current.fundedAmount.toString()}, chain holds ${onchain}`;
  }
}
