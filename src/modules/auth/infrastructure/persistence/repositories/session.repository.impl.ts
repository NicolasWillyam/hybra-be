import { Repository } from 'typeorm';
import { SessionRepository } from '../../../domain/repositories/session.repository';
import { Session } from '../../../domain/entities/session.entity';
import { SessionOrmEntity } from '../entities/session.orm-entity';
import { SessionMapper } from '../mappers/session.mapper';
import { SessionStatus } from '../../../domain/enums/session-status.enum';

export class SessionRepositoryImpl implements SessionRepository {
  constructor(private readonly repository: Repository<SessionOrmEntity>) {}

  async findById(id: string): Promise<Session | null> {
    const entity = await this.repository.findOne({
      where: { id },
    });

    return entity ? SessionMapper.toDomain(entity) : null;
  }

  async findByUserId(userId: string): Promise<Session[]> {
    const entities = await this.repository.find({
      where: { userId },
      order: {
        lastActivityAt: 'DESC',
      },
    });

    return entities.map(SessionMapper.toDomain);
  }

  async findActiveByUserId(userId: string): Promise<Session[]> {
    const entities = await this.repository.find({
      where: {
        userId,
        status: SessionStatus.ACTIVE,
      },
      order: {
        lastActivityAt: 'DESC',
      },
    });

    return entities.map(SessionMapper.toDomain);
  }

  async findActiveByDeviceId(deviceId: string): Promise<Session[]> {
    const entities = await this.repository.find({
      where: {
        deviceId,
        status: SessionStatus.ACTIVE,
      },
      order: {
        lastActivityAt: 'DESC',
      },
    });

    return entities.map(SessionMapper.toDomain);
  }

  async findManyByUserId(input: {
    userId: string;
    offset: number;
    limit: number;
  }): Promise<{
    items: Session[];
    total: number;
  }> {
    const [entities, total] = await this.repository.findAndCount({
      where: {
        userId: input.userId,
      },
      order: {
        lastActivityAt: 'DESC',
      },
      skip: input.offset,
      take: input.limit,
    });

    return {
      items: entities.map(SessionMapper.toDomain),
      total,
    };
  }

  async save(session: Session): Promise<Session> {
    const entity = SessionMapper.toOrm(session);

    const savedEntity = await this.repository.save(entity);

    return SessionMapper.toDomain(savedEntity);
  }

  async revoke(id: string, reason?: string): Promise<void> {
    await this.repository.update(
      { id },
      {
        status: SessionStatus.REVOKED,
        revokedAt: new Date(),
        revokeReason: reason ?? null,
      },
    );
  }

  async revokeAllByUserId(
    userId: string,
    reason?: string,
    exceptSessionId?: string,
  ): Promise<number> {
    const query = this.repository
      .createQueryBuilder()
      .update()
      .set({
        status: SessionStatus.REVOKED,
        revokedAt: new Date(),
        revokeReason: reason ?? null,
      })
      .where('user_id = :userId', { userId })
      .andWhere('status = :status', {
        status: SessionStatus.ACTIVE,
      });

    if (exceptSessionId) {
      query.andWhere('id != :exceptSessionId', {
        exceptSessionId,
      });
    }

    const result = await query.execute();

    return result.affected ?? 0;
  }

  async revokeAllByDeviceId(
    deviceId: string,
    reason?: string,
  ): Promise<number> {
    const result = await this.repository
      .createQueryBuilder()
      .update(SessionOrmEntity)
      .set({
        status: SessionStatus.REVOKED,
        revokedAt: new Date(),
        revokeReason: reason ?? null,
      })
      .where('device_id = :deviceId', {
        deviceId,
      })
      .andWhere('status = :status', {
        status: SessionStatus.ACTIVE,
      })
      .execute();

    return result.affected ?? 0;
  }

  async delete(id: string): Promise<void> {
    await this.repository.softDelete(id);
  }
}
