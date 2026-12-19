import { Inject, Injectable } from '@nestjs/common';

import {
  USER_REPOSITORY,
  type UserRepository,
} from '../../../user/domain/repositories/user.repository';

import {
  REGISTRATION_CHALLENGE_REPOSITORY,
  type RegistrationChallengeRepository,
} from '../../domain/repositories/registration-challenge.repository';

import { RegistrationChallenge } from '../../domain/entities/registration-challenge.entity';

import { OTP_GENERATOR, type OtpGenerator } from '../ports/otp-generator.port';

import { OTP_HASHER, type OtpHasher } from '../ports/otp-hasher.port';

import {
  EMAIL_PROVIDER,
  type EmailProvider,
} from '../ports/email-provider.port';

import {
  REGISTRATION_OTP_TTL_SECONDS,
  REGISTRATION_OTP_RESEND_COOLDOWN_SECONDS,
} from '../constants/registration.constants';

export interface ResendRegistrationOtpInput {
  email: string;
}

@Injectable()
export class ResendRegistrationOtpUseCase {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: UserRepository,

    @Inject(REGISTRATION_CHALLENGE_REPOSITORY)
    private readonly challengeRepository: RegistrationChallengeRepository,

    @Inject(OTP_GENERATOR)
    private readonly otpGenerator: OtpGenerator,

    @Inject(OTP_HASHER)
    private readonly otpHasher: OtpHasher,

    @Inject(EMAIL_PROVIDER)
    private readonly emailProvider: EmailProvider,
  ) {}

  async execute(input: ResendRegistrationOtpInput): Promise<void> {
    const email = input.email.trim().toLowerCase();

    if (await this.userRepository.existsByEmail(email)) {
      return;
    }

    const challenge = await this.challengeRepository.findByEmail(email);

    if (!challenge || challenge.isVerified() || challenge.isConsumed()) {
      return;
    }

    const now = new Date();

    if (!challenge.canResend(now, REGISTRATION_OTP_RESEND_COOLDOWN_SECONDS)) {
      return;
    }

    const otp = this.otpGenerator.generate();

    challenge.replaceOtp(
      this.otpHasher.hash(otp),
      now,
      REGISTRATION_OTP_TTL_SECONDS,
    );

    await this.challengeRepository.save(challenge);

    await this.emailProvider.sendRegistrationOtp(email, otp);
  }
}
