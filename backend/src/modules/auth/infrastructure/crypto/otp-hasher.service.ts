import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHmac, timingSafeEqual } from 'node:crypto';

import { OtpHasher } from '../../application/ports/otp-hasher.port';

@Injectable()
export class OtpHasherService implements OtpHasher {
  private readonly secret: string;

  constructor(private readonly configService: ConfigService) {
    this.secret = this.configService.getOrThrow<string>('OTP_HASH_SECRET');
  }

  hash(value: string): string {
    return createHmac('sha256', this.secret).update(value).digest('hex');
  }

  verify(value: string, hashedValue: string): boolean {
    const actual = Buffer.from(this.hash(value), 'hex');
    const expected = Buffer.from(hashedValue, 'hex');

    return (
      actual.length === expected.length && timingSafeEqual(actual, expected)
    );
  }
}
