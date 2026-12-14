import { Inject, Injectable } from '@nestjs/common';

import { ID_GENERATOR, type IdGenerator } from '../ports/id-generator.port';

import { OTP_GENERATOR, type OtpGenerator } from '../ports/otp-generator.port';

import { OTP_HASHER, type OtpHasher } from '../ports/otp-hasher.port';

import {
  EMAIL_PROVIDER,
  type EmailProvider,
} from '../ports/email-provider.port';

import {
  REGISTRATION_CHALLENGE_REPOSITORY,
  type RegistrationChallengeRepository,
} from '../../domain/repositories/registration-challenge.repository';

import { RegistrationChallenge } from '../../domain/entities/registration-challenge.entity';

import {
  USER_REPOSITORY,
  type UserRepository,
} from '../../../user/domain/repositories/user.repository';

import {
  REGISTRATION_OTP_TTL_SECONDS,
  REGISTRATION_OTP_RESEND_COOLDOWN_SECONDS,
} from '../constants/registration.constants';

export interface RequestRegistrationOtpInput {
  email: string;
}

@Injectable()
export class RequestRegistrationOtpUseCase {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: UserRepository,

    @Inject(REGISTRATION_CHALLENGE_REPOSITORY)
    private readonly challengeRepository: RegistrationChallengeRepository,

    @Inject(OTP_GENERATOR)
    private readonly otpGenerator: OtpGenerator,

    @Inject(OTP_HASHER)
    private readonly otpHasher: OtpHasher,

    @Inject(ID_GENERATOR)
    private readonly idGenerator: IdGenerator,

    @Inject(EMAIL_PROVIDER)
    private readonly emailProvider: EmailProvider,
  ) {}

  async execute(input: RequestRegistrationOtpInput): Promise<void> {
    const email = input.email.trim().toLowerCase();

    const emailExists = await this.userRepository.existsByEmail(email);

    if (emailExists) {
      return;
    }

    const now = new Date();

    const existing = await this.challengeRepository.findByEmail(email);

    // if (existing?.isVerified() && !existing.isConsumed()) {
    //   return;
    // }

    // if (
    //   existing &&
    //   !existing.canResend(now, REGISTRATION_OTP_RESEND_COOLDOWN_SECONDS)
    // ) {
    //   return;
    // }

    const otp = this.otpGenerator.generate();

    console.log('OTP :', otp);

    const challenge = RegistrationChallenge.create({
      id: existing?.id ?? this.idGenerator.generate(),
      email,
      otpHash: this.otpHasher.hash(otp),
      expiresAt: new Date(now.getTime() + REGISTRATION_OTP_TTL_SECONDS * 1000),
      attempts: 0,
      lastSentAt: now,
      verifiedAt: null,
      ticketHash: null,
      ticketExpiresAt: null,
      consumedAt: null,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    });

    await this.challengeRepository.save(challenge);

    // await this.emailProvider.sendRegistrationOtp(email, otp);
  }
}
