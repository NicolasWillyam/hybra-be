import { Injectable } from '@nestjs/common';
import { EntityManager } from 'typeorm';

import { ApiKeyRepository } from '../../../application/ports/api-key-repository.port';

import { ApiKey } from '../../../domain/entities/api-key.entity';
import { ApiKeyOrmEntity } from '../entities/api-key.orm-entity';
import { ApiKeyMapper } from '../mappers/api-key.mapper';

@Injectable()
export class ApiKeyRepositoryImpl implements ApiKeyRepository {
  constructor(private readonly manager: EntityManager) {}

  async findById(id: string): Promise<ApiKey | null> {
    const entity = await this.manager.findOne(ApiKeyOrmEntity, {
      where: { id },
    });

    return entity ? ApiKeyMapper.toDomain(entity) : null;
  }

  async findByKeyHash(keyHash: string): Promise<ApiKey | null> {
    const entity = await this.manager.findOne(ApiKeyOrmEntity, {
      where: { keyHash },
    });

    return entity ? ApiKeyMapper.toDomain(entity) : null;
  }

  async findManyByUserId(input: {
    userId: string;
    offset: number;
    limit: number;
  }): Promise<{ items: ApiKey[]; total: number }> {
    const [entities, total] = await this.manager.findAndCount(ApiKeyOrmEntity, {
      where: {
        userId: input.userId,
      },
      order: {
        createdAt: 'DESC',
      },
      skip: input.offset,
      take: input.limit,
    });

    return {
      items: entities.map(ApiKeyMapper.toDomain),
      total,
    };
  }

  async save(apiKey: ApiKey): Promise<ApiKey> {
    const entity = ApiKeyMapper.toPersistence(apiKey);
    const saved = await this.manager.save(ApiKeyOrmEntity, entity);

    return ApiKeyMapper.toDomain(saved);
  }

  async revoke(id: string): Promise<void> {
    await this.manager.update(
      ApiKeyOrmEntity,
      { id },
      {
        revokedAt: new Date(),
      },
    );
  }

  async updateLastUsedAt(id: string, at: Date): Promise<void> {
    await this.manager.update(
      ApiKeyOrmEntity,
      { id },
      {
        lastUsedAt: at,
      },
    );
  }
}
