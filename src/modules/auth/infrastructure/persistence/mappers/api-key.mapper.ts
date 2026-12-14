import { ApiKey } from '../../../domain/entities/api-key.entity';
import { ApiKeyOrmEntity } from '../entities/api-key.orm-entity';

export class ApiKeyMapper {
  static toDomain(entity: ApiKeyOrmEntity): ApiKey {
    return ApiKey.reconstitute({
      id: entity.id,
      userId: entity.userId,
      name: entity.name,
      keyPrefix: entity.keyPrefix,
      keyHash: entity.keyHash,
      scopes: entity.scopes,
      expiresAt: entity.expiresAt,
      lastUsedAt: entity.lastUsedAt,
      revokedAt: entity.revokedAt,
      createdAt: entity.createdAt,
    });
  }

  static toPersistence(domain: ApiKey): ApiKeyOrmEntity {
    const entity = new ApiKeyOrmEntity();

    entity.id = domain.getId();
    entity.userId = domain.getUserId();
    entity.name = domain.getName();
    entity.keyPrefix = domain.getKeyPrefix();
    entity.keyHash = domain.getKeyHash();
    entity.scopes = domain.getScopes();
    entity.expiresAt = domain.getExpiresAt();
    entity.lastUsedAt = domain.getLastUsedAt();
    entity.revokedAt = domain.getRevokedAt();
    entity.createdAt = domain.getCreatedAt();

    return entity;
  }
}
