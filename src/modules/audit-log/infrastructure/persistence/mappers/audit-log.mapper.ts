import { AuditLog } from '../../../domain/entities/audit-log';
import { AuditLogOrmEntity } from '../entities/audit-log.orm-entity';

export class AuditLogMapper {
  static toDomain(entity: AuditLogOrmEntity): AuditLog {
    return AuditLog.create({
      id: entity.id,
      actorUserId: entity.actorUserId,
      action: entity.action,
      resourceType: entity.resourceType,
      resourceId: entity.resourceId,
      metadata: entity.metadata,
      ipAddress: entity.ipAddress,
      userAgent: entity.userAgent,
      createdAt: entity.createdAt,
    });
  }

  static toPersistence(domain: AuditLog): Partial<AuditLogOrmEntity> {
    return {
      id: domain.getId(),
      actorUserId: domain.getActorUserId(),
      action: domain.getAction(),
      resourceType: domain.getResourceType(),
      resourceId: domain.getResourceId(),
      metadata: domain.getMetadata(),
      ipAddress: domain.getIpAddress(),
      userAgent: domain.getUserAgent(),
      createdAt: domain.getCreatedAt(),
    };
  }
}
