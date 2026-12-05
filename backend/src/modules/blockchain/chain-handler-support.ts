import type { Log, LogDescription, TransactionReceipt } from 'ethers';
import type {
  Commitment,
  OnchainCommitmentStatus,
  Prisma,
  ProcessedLogOutcome,
} from '../../generated/prisma/client.js';
import type { Db } from '../../common/audit/audit.service.js';
import type { PrismaService } from '../../prisma/prisma.service.js';

/** Shared types and helpers of the contract-log handlers. */

export interface LogContext {
  log: Log;
  event: LogDescription;
  receipt: TransactionReceipt;
  txHash: string;
  logIndex: number;
  blockNumber: number;
  /** Parses another log of the same receipt (for multi-log checks). */
  parse: (log: Log) => LogDescription | null;
}

export interface HandlerResult {
  outcome: ProcessedLogOutcome;
  detail?: string;
  commitmentId?: string | null;
}

/** The NEXORA commitment linked to the log's on-chain commitment id, if any. */
export function findLinkedCommitment(
  prisma: PrismaService,
  chainId: number,
  ctx: LogContext,
): Promise<Commitment | null> {
  return prisma.client.commitment.findUnique({
    where: {
      onchainChainId_onchainId: {
        onchainChainId: chainId,
        onchainId: BigInt(ctx.event.args.commitmentId),
      },
    },
  });
}

export function notLinked(ctx: LogContext): HandlerResult {
  return {
    outcome: 'IGNORED',
    detail: `On-chain commitment ${BigInt(ctx.event.args.commitmentId).toString()} is not linked to a NEXORA commitment`,
  };
}

export function checkTokenAndParty(
  commitment: Commitment,
  token: string,
  party: string | null,
  role: string,
): string | null {
  if (commitment.tokenAddress !== token)
    return `Token ${token} differs from the commitment token ${commitment.tokenAddress}`;
  if (party && party !== commitment.onchainOwner)
    return `The ${role} ${party} is not the registered owner ${commitment.onchainOwner}`;
  return null;
}

export async function setOnchainStatus(
  tx: Db,
  commitmentId: string,
  from: OnchainCommitmentStatus[],
  to: OnchainCommitmentStatus,
  extra: Prisma.CommitmentUpdateManyMutationInput = {},
) {
  // Only moves forward; replays and out-of-order reads are no-ops.
  await tx.commitment.updateMany({
    where: { id: commitmentId, onchainStatus: { in: from } },
    data: { ...extra, onchainStatus: to },
  });
  if (Object.keys(extra).length > 0) {
    await tx.commitment.updateMany({
      where: { id: commitmentId },
      data: extra,
    });
  }
}
