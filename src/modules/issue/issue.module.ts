import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { SharedModule } from '../../shared/shared.module';
import { ProjectModule } from '../project/project.module';
import { AuthorizationModule } from '../authorization/infrastructure/authorization.module';
import { AuthModule } from '../auth/auth.module';
import { IssueController } from './presentation/controllers/issue.controller';
import { IssueConfigurationController } from './presentation/controllers/issue-configuration.controller';
import {
  IssueCommentOrmEntity,
  IssueLabelAssignmentOrmEntity,
  IssueLabelOrmEntity,
  IssueLinkOrmEntity,
  IssueOrmEntity,
  IssuePriorityOrmEntity,
  IssueStatusOrmEntity,
  IssueTypeOrmEntity,
  IssueWorklogOrmEntity,
} from './infrastructure/persistence/entities/issue.orm-entity';
import { IssueRepositoryImpl } from './infrastructure/persistence/repositories/issue.repository.impl';
import { ISSUE_REPOSITORY } from './domain/repositories/issue.repository';
import { IssueConfigurationUseCase } from './application/use-cases/issue-configuration.use-case';
import { IssueUseCase } from './application/use-cases/issue.use-case';
import {
  IssueCommentUseCase,
  IssueLabelUseCase,
  IssueLinkUseCase,
  IssueWorklogUseCase,
} from './application/use-cases/issue-child.use-cases';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      IssueTypeOrmEntity,
      IssueStatusOrmEntity,
      IssuePriorityOrmEntity,
      IssueOrmEntity,
      IssueCommentOrmEntity,
      IssueLabelOrmEntity,
      IssueLabelAssignmentOrmEntity,
      IssueLinkOrmEntity,
      IssueWorklogOrmEntity,
    ]),
    SharedModule,
    ProjectModule,
    AuthorizationModule,
    AuthModule,
  ],
  controllers: [IssueController, IssueConfigurationController],
  providers: [
    IssueConfigurationUseCase,
    IssueUseCase,
    IssueCommentUseCase,
    IssueLabelUseCase,
    IssueLinkUseCase,
    IssueWorklogUseCase,
    {
      provide: ISSUE_REPOSITORY,
      inject: [DataSource],
      useFactory: (source: DataSource) => new IssueRepositoryImpl(source),
    },
  ],
  exports: [ISSUE_REPOSITORY, IssueUseCase],
})
export class IssueModule {}
