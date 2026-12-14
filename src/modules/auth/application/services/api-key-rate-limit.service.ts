import { Inject, Injectable } from '@nestjs/common';
import { RATE_LIMITER, type RateLimiter } from '../ports/rate-limiter';
import { ConfigService } from '@nestjs/config';
import { TooManyApiKeyRequestsError } from '../errors/too-many-api-key-requests.error';

@Injectable()
export class ApiKeyRateLimitService {
  constructor(
    @Inject(RATE_LIMITER)
    private readonly rateLimiter: RateLimiter,

    private readonly configService: ConfigService,
  ) {}

  async check(apiKeyId: string): Promise<void> {
    const max = this.configService.getOrThrow<number>('apiKey.rateLimitMax');

    const windowSeconds = this.configService.getOrThrow<number>(
      'apiKey.rateLimitWindowSeconds',
    );

    const key = `auth:api-key:rate:${apiKeyId}`;

    const count = await this.rateLimiter.increment(key, windowSeconds);

    if (count > max) {
      throw new TooManyApiKeyRequestsError();
    }
  }
}
