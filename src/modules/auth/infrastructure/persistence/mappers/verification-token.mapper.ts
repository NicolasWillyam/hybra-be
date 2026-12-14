import { VerificationToken } from '../../../domain/entities/verification-token.entity';
import { VerificationTokenType } from '../../../domain/enums/verification-token-type.enum';
import { VerificationTokenOrmEntity } from '../entities/verification-token.orm-entity';

export class VerificationTokenMapper {
  static toDomain(entity: VerificationTokenOrmEntity): VerificationToken {
    return VerificationToken.create({
      id: entity.id,
      userId: entity.userId,
      tokenHash: entity.tokenHash,
      type: entity.type as VerificationTokenType,
      expiresAt: entity.expiresAt,
      consumedAt: entity.consumedAt,
      createdAt: entity.createdAt,
    });
  }

  static toOrm(token: VerificationToken): VerificationTokenOrmEntity {
    const entity = new VerificationTokenOrmEntity();

    entity.id = token.getId();
    entity.userId = token.getUserId();
    entity.tokenHash = token.getTokenHash();
    entity.type = token.getType();
    entity.expiresAt = token.getExpiresAt();
    entity.consumedAt = token.getConsumedAt();
    entity.createdAt = token.getCreatedAt();

    return entity;
  }
}
