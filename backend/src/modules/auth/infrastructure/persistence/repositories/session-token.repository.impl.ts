import { IsNull, Repository } from 'typeorm';
import { SessionTokenRepository } from '../../../domain/repositories/session-token.repository';
import { SessionToken } from '../../../domain/entities/session-token.entity';
import { SessionTokenType } from '../../../domain/enums/session-token-type.enum';
import { SessionTokenOrmEntity } from '../entities/session-token.orm-entity';
import { SessionTokenMapper } from '../mappers/session-token.mapper';
import { SessionOrmEntity } from '../entities/session.orm-entity';
import { SessionStatus } from '../../../domain/enums/session-status.enum';

export class SessionTokenRepositoryImpl implements SessionTokenRepository {
  constructor(private readonly repository: Repository<SessionTokenOrmEntity>) {}

  async findById(id: string): Promise<SessionToken | null> {
    const entity = await this.repository.findOne({
      where: { id },
    });

    return entity ? SessionTokenMapper.toDomain(entity) : null;
  }

  async findByTokenHash(tokenHash: string): Promise<SessionToken | null> {
    const entity = await this.repository.findOne({
      where: { tokenHash },
    });

    return entity ? SessionTokenMapper.toDomain(entity) : null;
  }

  async findActiveBySessionId(
    sessionId: string,
    type?: SessionTokenType,
  ): Promise<SessionToken[]> {
    const where = {
      sessionId,
      ...(type ? { type } : {}),
      revokedAt: IsNull(),
    };

    const entities = await this.repository.find({
      where,
      order: {
        issuedAt: 'DESC',
      },
    });

    return entities.map(SessionTokenMapper.toDomain);
  }

  async save(token: SessionToken): Promise<SessionToken> {
    const entity = SessionTokenMapper.toOrm(token);

    const savedEntity = await this.repository.save(entity);

    return SessionTokenMapper.toDomain(savedEntity);
  }

  async consumeForRotation(
    id: string,
    replacedByTokenId: string,
  ): Promise<boolean> {
    const result = await this.repository.update(
      {
        id,
        revokedAt: IsNull(),
      },
      {
        revokedAt: new Date(),
        replacedByTokenId,
      },
    );

    return result.affected === 1;
  }

  async revoke(id: string, replacedByTokenId?: string): Promise<void> {
    await this.repository.update(
      { id },
      {
        revokedAt: new Date(),
        replacedByTokenId: replacedByTokenId ?? null,
      },
    );
  }

  async revokeAllBySessionId(sessionId: string): Promise<number> {
    const result = await this.repository
      .createQueryBuilder()
      .update(SessionTokenOrmEntity)
      .set({
        revokedAt: new Date(),
      })
      .where('session_id = :sessionId', {
        sessionId,
      })
      .andWhere('revoked_at IS NULL')
      .execute();

    return result.affected ?? 0;
  }

  async revokeAllByDeviceId(deviceId: string): Promise<number> {
    const result = await this.repository
      .createQueryBuilder()
      .update(SessionTokenOrmEntity)
      .set({
        revokedAt: new Date(),
      })
      .where(
        `session_id IN (
        SELECT id
        FROM sessions
        WHERE device_id = :deviceId
      )`,
        { deviceId },
      )
      .andWhere('revoked_at IS NULL')
      .execute();

    return result.affected ?? 0;
  }

  async revokeAllByUserId(
    userId: string,
    exceptSessionId?: string,
  ): Promise<number> {
    const normalizedExceptId = exceptSessionId?.trim();
    const whereSql = normalizedExceptId
      ? `
      session_id IN (
        SELECT id
        FROM sessions
        WHERE user_id = :userId
          AND id != :exceptSessionId
      )
    `
      : `
      session_id IN (
        SELECT id
        FROM sessions
        WHERE user_id = :userId
      )
    `;

    const query = this.repository
      .createQueryBuilder()
      .update(SessionTokenOrmEntity)
      .set({
        revokedAt: new Date(),
      })
      .where(whereSql)
      .andWhere('revoked_at IS NULL')
      .setParameter('userId', userId);

    if (normalizedExceptId) {
      query.setParameter('exceptSessionId', normalizedExceptId);
    }

    const result = await query.execute();

    return result.affected ?? 0;
  }

  async markReuseDetected(id: string): Promise<void> {
    await this.repository.update(
      { id },
      {
        reuseDetectedAt: new Date(),
      },
    );
  }

  async delete(id: string): Promise<void> {
    await this.repository.softDelete(id);
  }
}
