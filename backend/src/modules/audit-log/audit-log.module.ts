import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AuditLogOrmEntity } from './infrastructure/persistence/entities/audit-log.orm-entity';
import { AuditLogRepositoryImpl } from './infrastructure/persistence/repositories/typeorm-audit-log.repository';
import { AUDIT_LOG_REPOSITORY } from './domain/repositories/audit-log.repository';
import { AuditLogService } from './application/services/audit-log.service';
import { SharedModule } from '../../shared/shared.module';
import { DataSource } from 'typeorm';
import { AuditLogController } from './presentation/http/audit-log.controller';
import { ListAuditLogsUseCase } from './use-cases/list-audit-logs.use-case';
import { AuthModule } from '../auth/auth.module';
import { AuthorizationModule } from '../authorization/infrastructure/authorization.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([AuditLogOrmEntity]),
    forwardRef(() => AuthModule),
    SharedModule,
    AuthorizationModule,
  ],
  controllers: [AuditLogController],
  providers: [
    AuditLogService,
    ListAuditLogsUseCase,
    {
      provide: AUDIT_LOG_REPOSITORY,
      inject: [DataSource],
      useFactory: (dataSource: DataSource) =>
        new AuditLogRepositoryImpl(dataSource.getRepository(AuditLogOrmEntity)),
    },
  ],
  exports: [AuditLogService, AUDIT_LOG_REPOSITORY],
})
export class AuditLogModule {}
