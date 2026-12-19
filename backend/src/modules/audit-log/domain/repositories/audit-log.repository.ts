import { AuditLog } from '../entities/audit-log';

export const AUDIT_LOG_REPOSITORY = Symbol('AUDIT_LOG_REPOSITORY');

export interface AuditLogRepository {
  save(auditLog: AuditLog): Promise<AuditLog>;

  findMany(input: {
    offset: number;
    limit: number;
    actorUserId?: string;
    action?: string;
    resourceType?: string;
    resourceId?: string;
  }): Promise<{
    items: AuditLog[];
    total: number;
  }>;
}
