import { Injectable } from '@nestjs/common';
import { VerificationTokenRepository } from '../../../domain/repositories/verification-token.repository';
import { VerificationTokenOrmEntity } from '../entities/verification-token.orm-entity';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { VerificationToken } from '../../../domain/entities/verification-token.entity';
import { VerificationTokenMapper } from '../mappers/verification-token.mapper';

@Injectable()
export class VerificationTokenRepositoryImpl implements VerificationTokenRepository {
  constructor(
    @InjectRepository(VerificationTokenOrmEntity)
    private readonly repository: Repository<VerificationTokenOrmEntity>,
  ) {}

  async findByTokenHash(tokenHash: string): Promise<VerificationToken | null> {
    const entity = await this.repository.findOne({
      where: { tokenHash },
    });

    return entity ? VerificationTokenMapper.toDomain(entity) : null;
  }

  async save(token: VerificationToken): Promise<VerificationToken> {
    const entity = VerificationTokenMapper.toOrm(token);
    const saved = await this.repository.save(entity);

    return VerificationTokenMapper.toDomain(saved);
  }

  async consume(id: string): Promise<void> {
    await this.repository.update(
      { id, consumedAt: IsNull() },
      { consumedAt: new Date() },
    );
  }

  async revokeActiveByUserIdAndType(
    userId: string,
    type: string,
  ): Promise<number> {
    const result = await this.repository.update(
      {
        userId,
        type,
        consumedAt: IsNull(),
      },
      {
        consumedAt: new Date(),
      },
    );

    return result.affected ?? 0;
  }
}
