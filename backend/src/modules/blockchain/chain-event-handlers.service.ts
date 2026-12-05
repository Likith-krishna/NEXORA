import { Injectable, Logger } from '@nestjs/common';
import type { HandlerResult, LogContext } from './chain-handler-support.js';
import { EscrowEventHandlers } from './escrow-event-handlers.service.js';
import { MilestoneEventHandlers } from './milestone-event-handlers.service.js';
import { RegistryEventHandlers } from './registry-event-handlers.service.js';

export type { HandlerResult, LogContext } from './chain-handler-support.js';

/**
 * Applies verified, final contract logs to the database through the existing
 * service hooks. Every handler is idempotent: replaying a log (after a crash,
 * or from a second listener) changes nothing twice, because each write is a
 * compare-and-set transition or is unique per (txHash, logIndex).
 *
 * This service only dispatches by event name; the handlers live with their
 * contract or event family (registry, escrow, milestones).
 */
@Injectable()
export class ChainEventHandlersService {
  private readonly logger = new Logger(ChainEventHandlersService.name);

  constructor(
    private readonly registry: RegistryEventHandlers,
    private readonly escrow: EscrowEventHandlers,
    private readonly milestones: MilestoneEventHandlers,
  ) {}

  async handle(ctx: LogContext): Promise<HandlerResult> {
    switch (ctx.event.name) {
      case 'CommitmentRegistered':
        return this.registry.registered(ctx);
      case 'CommitmentActivated':
        return this.registry.activated(ctx);
      case 'CommitmentTriggered':
        return this.registry.triggered(ctx);
      case 'CommitmentCancelled':
        return this.registry.cancelledOrExpired(ctx, 'CANCELLED');
      case 'CommitmentExpired':
        return this.registry.cancelledOrExpired(ctx, 'EXPIRED');
      case 'Deposited':
        return this.escrow.deposited(ctx);
      case 'EscrowFunded':
        return this.escrow.escrowFunded(ctx);
      case 'FundsReleased':
        return this.escrow.fundsReleased(ctx);
      case 'FundsRefunded':
        return this.escrow.fundsRefunded(ctx);
      case 'MilestoneReleased':
        return this.milestones.milestoneReleased(ctx);
      case 'MilestoneExpired':
        return this.milestones.milestoneExpired(ctx);
      case 'MilestoneRefunded':
        return this.milestones.milestoneRefunded(ctx);
      case 'CommitmentExecuted':
        return this.registry.executed(ctx);
      case 'CommitmentProjectsLinked':
      case 'CommitmentApprovalRulesSet':
      case 'CommitmentMilestonesSet':
        return {
          outcome: 'IGNORED',
          detail: 'Checked as part of the CommitmentRegistered verification',
        };
      case 'Paused':
      case 'Unpaused':
      case 'RoleGranted':
      case 'RoleRevoked':
      case 'RoleAdminChanged':
      case 'EscrowManagerBound':
        this.logger.warn(
          `Operational event ${ctx.event.name} in ${ctx.txHash}: ${ctx.event.args.toString()}`,
        );
        return {
          outcome: 'IGNORED',
          detail: 'Operational event (logged for operators)',
        };
      default:
        return { outcome: 'IGNORED', detail: 'Not used by NEXORA' };
    }
  }
}
