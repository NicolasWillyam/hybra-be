import { RegistrationChallenge } from '../../../domain/entities/registration-challenge.entity';
import { RegistrationChallengeOrmEntity } from '../entities/registration-challenge.orm-entity';

export class RegistrationChallengeMapper {
  static toDomain(
    entity: RegistrationChallengeOrmEntity,
  ): RegistrationChallenge {
    return RegistrationChallenge.create({
      id: entity.id,
      email: entity.email,
      otpHash: entity.otpHash,
      expiresAt: entity.expiresAt,
      attempts: entity.attempts,
      lastSentAt: entity.lastSentAt,
      verifiedAt: entity.verifiedAt,
      ticketHash: entity.ticketHash,
      ticketExpiresAt: entity.ticketExpiresAt,
      consumedAt: entity.consumedAt,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    });
  }

  static toPersistence(
    challenge: RegistrationChallenge,
  ): RegistrationChallengeOrmEntity {
    const entity = new RegistrationChallengeOrmEntity();

    entity.id = challenge.id;
    entity.email = challenge.email;
    entity.otpHash = challenge.otpHash;
    entity.expiresAt = challenge.expiresAt;
    entity.attempts = challenge.attempts;
    entity.lastSentAt = challenge.lastSentAt;
    entity.verifiedAt = challenge.verifiedAt;
    entity.ticketHash = challenge.ticketHash;
    entity.ticketExpiresAt = challenge.ticketExpiresAt;
    entity.consumedAt = challenge.consumedAt;
    entity.createdAt = challenge.createdAt;
    entity.updatedAt = challenge.updatedAt;

    return entity;
  }
}
