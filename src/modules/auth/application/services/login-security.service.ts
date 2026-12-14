import { Inject, Injectable } from '@nestjs/common';
import { createHash } from 'crypto';

// import {
//   LOGIN_ATTEMPT_REPOSITORY,
//   type LoginAttemptRepository,
// } from '../../domain/repositories/login-attempt.repository';

import { RATE_LIMITER, type RateLimiter } from '../ports/rate-limiter';

@Injectable()
export class LoginSecurityService {
  private readonly windowSeconds = 15 * 60;

  private readonly maxEmailFailures = 5;

  private readonly maxIpFailures = 20;

  constructor(
    // @Inject(LOGIN_ATTEMPT_REPOSITORY)
    // private readonly repository: LoginAttemptRepository,

    @Inject(RATE_LIMITER)
    private readonly rateLimiter: RateLimiter,
  ) {}

  async check(
    email: string,
    ipAddress?: string,
  ): Promise<{
    blocked: boolean;
    emailFailures: number;
    ipFailures: number;
  }> {
    const emailFailures = await this.rateLimiter.get(this.emailKey(email));

    const ipFailures = ipAddress
      ? await this.rateLimiter.get(this.ipKey(ipAddress))
      : 0;

    return {
      blocked:
        emailFailures >= this.maxEmailFailures ||
        ipFailures >= this.maxIpFailures,
      emailFailures,
      ipFailures,
    };
  }

  async recordFailure(
    email: string,
    ipAddress?: string,
  ): Promise<{
    emailFailures: number;
    ipFailures: number;
  }> {
    const emailFailures = await this.rateLimiter.increment(
      this.emailKey(email),
      this.windowSeconds,
    );

    const ipFailures = ipAddress
      ? await this.rateLimiter.increment(
          this.ipKey(ipAddress),
          this.windowSeconds,
        )
      : 0;

    return {
      emailFailures,
      ipFailures,
    };
  }

  async resetEmail(email: string): Promise<void> {
    await this.rateLimiter.reset(this.emailKey(email));
  }

  private emailKey(email: string): string {
    const normalizedEmail = email.trim().toLowerCase();

    const hash = createHash('sha256').update(normalizedEmail).digest('hex');

    return `auth:login:fail:email:${hash}`;
  }

  private ipKey(ipAddress: string): string {
    return `auth:login:fail:ip:${ipAddress}`;
  }
}
