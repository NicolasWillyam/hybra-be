import { LoginAttempt } from '../../../domain/entities/login-attempt.entity';
import { LoginAttemptResult } from '../../../domain/enums/login-attempt-result.enum';
import { LoginAttemptOrmEntity } from '../entities/login-attempt.orm-entity';

export class LoginAttemptMapper {
  static toDomain(entity: LoginAttemptOrmEntity): LoginAttempt {
    return LoginAttempt.create({
      id: entity.id,
      userId: entity.userId,
      email: entity.email,
      ipAddress: entity.ipAddress,
      userAgent: entity.userAgent,
      result: entity.result as LoginAttemptResult,
      createdAt: entity.createdAt,
    });
  }

  static toOrm(attempt: LoginAttempt): LoginAttemptOrmEntity {
    const entity = new LoginAttemptOrmEntity();

    entity.id = attempt.getId();
    entity.userId = attempt.getUserId();
    entity.email = attempt.getEmail();
    entity.ipAddress = attempt.getIpAddress();
    entity.userAgent = attempt.getUserAgent();
    entity.result = attempt.getResult();
    entity.createdAt = attempt.getCreatedAt();

    return entity;
  }
}
