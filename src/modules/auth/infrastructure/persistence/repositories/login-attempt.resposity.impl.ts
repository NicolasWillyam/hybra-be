import { Injectable } from '@nestjs/common';
import { LoginAttemptRepository } from '../../../domain/repositories/login-attempt.repository';
import { LoginAttemptOrmEntity } from '../entities/login-attempt.orm-entity';
import { InjectRepository } from '@nestjs/typeorm';
import { MoreThanOrEqual, Repository } from 'typeorm';
import { LoginAttempt } from '../../../domain/entities/login-attempt.entity';
import { LoginAttemptMapper } from '../mappers/login-attempt.mapper';
import { LoginAttemptResult } from '../../../domain/enums/login-attempt-result.enum';

@Injectable()
export class LoginAttemptRepositoryImpl implements LoginAttemptRepository {
  constructor(
    @InjectRepository(LoginAttemptOrmEntity)
    private readonly repository: Repository<LoginAttemptOrmEntity>,
  ) {}

  async save(attempt: LoginAttempt): Promise<LoginAttempt> {
    const entity = LoginAttemptMapper.toOrm(attempt);

    const saved = await this.repository.save(entity);

    return LoginAttemptMapper.toDomain(saved);
  }

  async countRecentFailuresByEmail(
    email: string,
    since: Date,
  ): Promise<number> {
    return this.repository.count({
      where: {
        email,
        result: LoginAttemptResult.INVALID_PASSWORD,
        createdAt: MoreThanOrEqual(since),
      },
    });
  }

  async countRecentFailuresByIp(
    ipAddress: string,
    since: Date,
  ): Promise<number> {
    return this.repository.count({
      where: {
        ipAddress,
        result: LoginAttemptResult.INVALID_PASSWORD,
        createdAt: MoreThanOrEqual(since),
      },
    });
  }

  async deleteOlderThan(before: Date): Promise<number> {
    const result = await this.repository
      .createQueryBuilder()
      .delete()
      .from(LoginAttemptOrmEntity)
      .where('created_at < :before', { before })
      .execute();

    return result.affected ?? 0;
  }
}
