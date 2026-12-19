import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { AuditLog } from '../../../domain/entities/audit-log';
import { AuditLogRepository } from '../../../domain/repositories/audit-log.repository';
import { AuditLogMapper } from '../mappers/audit-log.mapper';
import { AuditLogOrmEntity } from '../entities/audit-log.orm-entity';

@Injectable()
export class AuditLogRepositoryImpl implements AuditLogRepository {
  constructor(
    @InjectRepository(AuditLogOrmEntity)
    private readonly repository: Repository<AuditLogOrmEntity>,
  ) {}

  async save(auditLog: AuditLog): Promise<AuditLog> {
    const entity = this.repository.create(
      AuditLogMapper.toPersistence(auditLog),
    );

    const saved = await this.repository.save(entity);

    return AuditLogMapper.toDomain(saved);
  }

  async findMany(input: {
    offset: number;
    limit: number;
    actorUserId?: string;
    action?: string;
    resourceType?: string;
    resourceId?: string;
  }): Promise<{ items: AuditLog[]; total: number }> {
    const query = this.repository.createQueryBuilder('audit');

    if (input.actorUserId) {
      query.andWhere('audit.actor_user_id = :actorUserId', {
        actorUserId: input.actorUserId,
      });
    }

    if (input.action) {
      query.andWhere('audit.action = :action', {
        action: input.action,
      });
    }

    if (input.resourceType) {
      query.andWhere('audit.resource_type = :resourceType', {
        resourceType: input.resourceType,
      });
    }

    if (input.resourceId) {
      query.andWhere('audit.resource_id = :resourceId', {
        resourceId: input.resourceId,
      });
    }

    query
      .orderBy('audit.created_at', 'DESC')
      .skip(input.offset)
      .take(input.limit);

    const [entities, total] = await query.getManyAndCount();

    return {
      items: entities.map(AuditLogMapper.toDomain),
      total,
    };
  }
}
