import { Injectable } from '@nestjs/common';
import { RedisService } from './redis.service';
import { RateLimiter } from '../../../modules/auth/application/ports/rate-limiter';

@Injectable()
export class RedisRateLimiterService implements RateLimiter {
  constructor(private readonly redisService: RedisService) {}

  async increment(key: string, windowSeconds: number): Promise<number> {
    return this.redisService.increment(key, windowSeconds);
  }

  async get(key: string): Promise<number> {
    const value = await this.redisService.get(key);

    return value ? Number(value) : 0;
  }

  async reset(key: string): Promise<void> {
    await this.redisService.delete(key);
  }
}
