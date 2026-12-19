import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { SharedModule } from '../../shared/shared.module';
import { BoardModule } from '../board/board.module';
import { IssueModule } from '../issue/issue.module';
import { AuthorizationModule } from '../authorization/infrastructure/authorization.module';
import { SprintController } from './presentation/controllers/sprint.controller';
import { SprintUseCase } from './application/use-cases/sprint.use-case';
import { SprintOrmEntity } from './infrastructure/persistence/entities/sprint.orm-entity';
import { SprintIssueOrmEntity } from './infrastructure/persistence/entities/sprint-issue.orm-entity';
import { SprintRepositoryImpl } from './infrastructure/persistence/repositories/sprint.repository.impl';
import { SPRINT_REPOSITORY } from './domain/repositories/sprint.repository';
import { ProjectModule } from '../project/project.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([SprintOrmEntity, SprintIssueOrmEntity]),
    SharedModule,
    BoardModule,
    IssueModule,
    ProjectModule,
    AuthorizationModule,
    AuthModule,
  ],
  controllers: [SprintController],
  providers: [
    SprintUseCase,
    {
      provide: SPRINT_REPOSITORY,
      inject: [DataSource],
      useFactory: (source: DataSource) => new SprintRepositoryImpl(source),
    },
  ],
  exports: [SPRINT_REPOSITORY],
})
export class SprintModule {}
