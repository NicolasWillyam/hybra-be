import { Inject, Injectable } from '@nestjs/common';
import {
  AUDIT_LOG_REPOSITORY,
  type AuditLogRepository,
} from '../domain/repositories/audit-log.repository';

@Injectable()
export class ListAuditLogsUseCase {
  constructor(
    @Inject(AUDIT_LOG_REPOSITORY)
    private readonly auditLogRepository: AuditLogRepository,
  ) {}

  async execute(input: {
    page: number;
    limit: number;
    actorUserId?: string;
    action?: string;
    resourceType?: string;
    resourceId?: string;
  }) {
    const offset = (input.page - 1) * input.limit;

    return this.auditLogRepository.findMany({
      offset,
      limit: input.limit,
      actorUserId: input.actorUserId,
      action: input.action,
      resourceType: input.resourceType,
      resourceId: input.resourceId,
    });
  }
}
