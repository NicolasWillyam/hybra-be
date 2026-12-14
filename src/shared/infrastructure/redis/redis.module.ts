import { Global, Module } from '@nestjs/common';
import { RedisService } from './redis.service';
import { RATE_LIMITER } from '../../../modules/auth/application/ports/rate-limiter';
import { RedisRateLimiterService } from './redis-rate-limiter.service';

@Global()
@Module({
  providers: [
    RedisService,
    {
      provide: RATE_LIMITER,
      useClass: RedisRateLimiterService,
    },
  ],

  exports: [RedisService],
})
export class RedisModule {}
