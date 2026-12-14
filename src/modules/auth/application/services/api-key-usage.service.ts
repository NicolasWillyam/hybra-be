import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { RedisService } from '../../../../shared/infrastructure/redis/redis.service';

import {
  UNIT_OF_WORK,
  type UnitOfWork,
} from '../../../../shared/application/transaction/unit-of-work';

@Injectable()
export class ApiKeyUsageService {
  constructor(
    private readonly redisService: RedisService,

    @Inject(UNIT_OF_WORK)
    private readonly unitOfWork: UnitOfWork,

    private readonly configService: ConfigService,
  ) {}

  async markUsed(apiKeyId: string): Promise<void> {
    const interval = this.configService.getOrThrow<number>(
      'apiKey.lastUsedUpdateIntervalSeconds',
    );

    const redisKey = `auth:api-key:last-used:${apiKeyId}`;

    const acquired = await this.redisService.set(redisKey, '1', interval, true);

    if (!acquired) {
      return;
    }

    await this.unitOfWork.execute(async (repositories) => {
      await repositories.apiKeys.updateLastUsedAt(apiKeyId, new Date());
    });
  }
}
