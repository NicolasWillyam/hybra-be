import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';

import { OTP_HASHER, type OtpHasher } from '../ports/otp-hasher.port';

import {
  SECURE_TOKEN_GENERATOR,
  type SecureTokenGenerator,
} from '../ports/secure-token-generator.port';

import {
  REGISTRATION_CHALLENGE_REPOSITORY,
  type RegistrationChallengeRepository,
} from '../../domain/repositories/registration-challenge.repository';

import {
  REGISTRATION_OTP_MAX_ATTEMPTS,
  REGISTRATION_TICKET_TTL_SECONDS,
} from '../constants/registration.constants';

export interface VerifyRegistrationOtpInput {
  email: string;
  otp: string;
}

export interface VerifyRegistrationOtpOutput {
  registrationTicket: string;
  expiresIn: number;
}

@Injectable()
export class VerifyRegistrationOtpUseCase {
  constructor(
    @Inject(REGISTRATION_CHALLENGE_REPOSITORY)
    private readonly challengeRepository: RegistrationChallengeRepository,

    @Inject(OTP_HASHER)
    private readonly otpHasher: OtpHasher,

    @Inject(SECURE_TOKEN_GENERATOR)
    private readonly secureTokenGenerator: SecureTokenGenerator,
  ) {}

  async execute(
    input: VerifyRegistrationOtpInput,
  ): Promise<VerifyRegistrationOtpOutput> {
    const email = input.email.trim().toLowerCase();
    const now = new Date();

    const challenge = await this.challengeRepository.findByEmail(email);

    if (
      !challenge ||
      challenge.isExpired(now) ||
      challenge.isLocked(REGISTRATION_OTP_MAX_ATTEMPTS) ||
      challenge.isVerified() ||
      challenge.isConsumed()
    ) {
      throw new UnauthorizedException('Invalid or expired OTP');
    }

    const valid = this.otpHasher.verify(input.otp, challenge.otpHash);

    if (!valid) {
      challenge.incrementAttempts(now);
      await this.challengeRepository.save(challenge);

      throw new UnauthorizedException('Invalid or expired OTP');
    }

    const registrationTicket = this.secureTokenGenerator.generate();

    const ticketHash = this.otpHasher.hash(registrationTicket);

    challenge.markVerified(ticketHash, now, REGISTRATION_TICKET_TTL_SECONDS);

    await this.challengeRepository.save(challenge);

    return {
      registrationTicket,
      expiresIn: REGISTRATION_TICKET_TTL_SECONDS,
    };
  }
}
