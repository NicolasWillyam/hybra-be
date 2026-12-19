import { AuditLog } from '../../../domain/entities/audit-log';

export class AuditLogResponseDto {
  id: string;
  actorUserId: string | null;
  action: string;
  resourceType: string;
  resourceId: string | null;
  metadata: Record<string, unknown> | null;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: Date;

  static fromDomain(auditLog: AuditLog): AuditLogResponseDto {
    const response = new AuditLogResponseDto();

    response.id = auditLog.getId();
    response.actorUserId = auditLog.getActorUserId();
    response.action = auditLog.getAction();
    response.resourceType = auditLog.getResourceType();
    response.resourceId = auditLog.getResourceId();
    response.metadata = auditLog.getMetadata();
    response.ipAddress = auditLog.getIpAddress();
    response.userAgent = auditLog.getUserAgent();
    response.createdAt = auditLog.getCreatedAt();

    return response;
  }
}
