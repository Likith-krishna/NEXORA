import { Module } from '@nestjs/common';
import { ProjectsModule } from '../projects/projects.module.js';
import { CommitmentLifecycleService } from './commitment-lifecycle.service.js';
import { CommitmentQueriesService } from './commitment-queries.service.js';
import { CommitmentValidationService } from './commitment-validation.service.js';
import { CommitmentsController } from './commitments.controller.js';
import { CommitmentsService } from './commitments.service.js';

/**
 * CommitmentsModule — WHEN / IF / THEN commitments, their validation and the
 * state machine every status change goes through.
 */
@Module({
  imports: [ProjectsModule],
  controllers: [CommitmentsController],
  providers: [
    CommitmentsService,
    CommitmentValidationService,
    CommitmentLifecycleService,
    CommitmentQueriesService,
  ],
  exports: [CommitmentsService],
})
export class CommitmentsModule {}
