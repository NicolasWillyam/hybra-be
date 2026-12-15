import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';

import { User } from '../../../user/domain/entities/user.entity';

import {
  USER_REPOSITORY,
  type UserRepository,
} from '../../../user/domain/repositories/user.repository';

import {
  REGISTRATION_CHALLENGE_REPOSITORY,
  type RegistrationChallengeRepository,
} from '../../domain/repositories/registration-challenge.repository';

import {
  PASSWORD_HASHER,
  type PasswordHasher,
} from '../ports/password-hasher.port';

import { ID_GENERATOR, type IdGenerator } from '../ports/id-generator.port';

import { OTP_HASHER, type OtpHasher } from '../ports/otp-hasher.port';

import { ConflictError } from '../../../../shared/application/errors/conflict.error';
import { AssignDefaultRoleToUserUseCase } from '../../../authorization/application/use-cases/assign-default-role-to-user.use-case';

export interface CompleteRegistrationInput {
  registrationTicket: string;
  password: string;
  username?: string;
}

export interface CompleteRegistrationOutput {
  user: User;
}

@Injectable()
export class CompleteRegistrationUseCase {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: UserRepository,

    @Inject(REGISTRATION_CHALLENGE_REPOSITORY)
    private readonly challengeRepository: RegistrationChallengeRepository,

    @Inject(PASSWORD_HASHER)
    private readonly passwordHasher: PasswordHasher,

    @Inject(ID_GENERATOR)
    private readonly idGenerator: IdGenerator,

    @Inject(OTP_HASHER)
    private readonly otpHasher: OtpHasher,

    private readonly assignDefaultRole: AssignDefaultRoleToUserUseCase,
  ) {}

  async execute(
    input: CompleteRegistrationInput,
  ): Promise<CompleteRegistrationOutput> {
    console.log('check');
    const ticketHash = this.otpHasher.hash(input.registrationTicket);

    console.log('ticketHash: ', ticketHash);

    const challenge =
      await this.challengeRepository.findByTicketHash(ticketHash);

    console.log('challenge: ', challenge);

    const now = new Date();

    if (
      !challenge ||
      !challenge.isVerified() ||
      challenge.isConsumed() ||
      challenge.isTicketExpired(now)
    ) {
      throw new UnauthorizedException(
        'Registration ticket is invalid or expired',
      );
    }

    console.log('RAW INPUT:', input.username);
    console.log('NORMALIZED INPUT:', input.username?.trim());

    const email = challenge.email;
    const username = input.username?.trim() || undefined;

    const emailExists = await this.userRepository.existsByEmail(email);

    if (emailExists) {
      throw new ConflictError('Email is already registered');
    }

    if (username) {
      const usernameExists =
        await this.userRepository.existsByUsername(username);

      if (usernameExists) {
        throw new ConflictError('Username is already taken');
      }
    }

    const passwordHash = await this.passwordHasher.hash(input.password);

    const user = User.create({
      id: this.idGenerator.generate(),
      email,
      username,
      passwordHash,
    });

    console.log('DOMAIN USERNAME:', user.getUsername());
    user.verifyEmail();

    const savedUser = await this.userRepository.save(user);

    await this.assignDefaultRole.execute(savedUser.getId());

    challenge.consume(now);

    await this.challengeRepository.save(challenge);

    return {
      user: savedUser,
    };
  }
}
