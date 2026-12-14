import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { RegistrationChallengeRepository } from '../../../domain/repositories/registration-challenge.repository';

import { RegistrationChallenge } from '../../../domain/entities/registration-challenge.entity';

import { RegistrationChallengeOrmEntity } from '../entities/registration-challenge.orm-entity';

import { RegistrationChallengeMapper } from '../mappers/registration-challenge.mapper';

@Injectable()
export class RegistrationChallengeRepositoryImpl implements RegistrationChallengeRepository {
  constructor(
    @InjectRepository(RegistrationChallengeOrmEntity)
    private readonly repository: Repository<RegistrationChallengeOrmEntity>,
  ) {}

  async findByEmail(email: string): Promise<RegistrationChallenge | null> {
    const entity = await this.repository.findOne({
      where: { email },
    });

    return entity ? RegistrationChallengeMapper.toDomain(entity) : null;
  }

  async findByTicketHash(
    ticketHash: string,
  ): Promise<RegistrationChallenge | null> {
    const entity = await this.repository.findOne({
      where: { ticketHash },
    });

    return entity ? RegistrationChallengeMapper.toDomain(entity) : null;
  }

  async save(challenge: RegistrationChallenge): Promise<RegistrationChallenge> {
    const entity = RegistrationChallengeMapper.toPersistence(challenge);

    const saved = await this.repository.save(entity);

    return RegistrationChallengeMapper.toDomain(saved);
  }

  async deleteByEmail(email: string): Promise<void> {
    await this.repository.delete({ email });
  }
}
