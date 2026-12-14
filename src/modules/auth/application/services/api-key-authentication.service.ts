import { Inject, Injectable } from '@nestjs/common';

import {
  UNIT_OF_WORK,
  type UnitOfWork,
} from '../../../../shared/application/transaction/unit-of-work';

import {
  SECURE_TOKEN_GENERATOR,
  type SecureTokenGenerator,
} from '../ports/secure-token-generator.port';
import { ApiKeyRateLimitService } from './api-key-rate-limit.service';
import { ApiKeyUsageService } from './api-key-usage.service';

@Injectable()
export class ApiKeyAuthenticationService {
  constructor(
    @Inject(UNIT_OF_WORK)
    private readonly unitOfWork: UnitOfWork,

    @Inject(SECURE_TOKEN_GENERATOR)
    private readonly secureTokenGenerator: SecureTokenGenerator,

    private readonly rateLimitService: ApiKeyRateLimitService,

    private readonly usageService: ApiKeyUsageService,
  ) {}

  async authenticate(rawApiKey: string) {
    const keyHash = this.secureTokenGenerator.hash(rawApiKey);

    const result = await this.unitOfWork.execute(async (repositories) => {
      const apiKey = await repositories.apiKeys.findByKeyHash(keyHash);

      if (!apiKey || !apiKey.isActive()) {
        return null;
      }

      return {
        apiKeyId: apiKey.getId(),
        userId: apiKey.getUserId(),
        scopes: apiKey.getScopes(),
      };
    });

    if (!result) {
      return null;
    }

    await this.rateLimitService.check(result.apiKeyId);

    await this.usageService.markUsed(result.apiKeyId);

    return result;
  }
}
