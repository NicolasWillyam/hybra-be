import { Inject, Injectable } from '@nestjs/common';

import {
  UNIT_OF_WORK,
  type UnitOfWork,
} from '../../../../shared/application/transaction/unit-of-work';

import { ApiKeyStatus } from '../../domain/enums/api-key-status.enum';

export interface GetApiKeyInput {
  userId: string;
  apiKeyId: string;
}

@Injectable()
export class GetApiKeyUseCase {
  constructor(
    @Inject(UNIT_OF_WORK)
    private readonly unitOfWork: UnitOfWork,
  ) {}

  async execute(input: GetApiKeyInput) {
    return this.unitOfWork.execute(async (repositories) => {
      const apiKey = await repositories.apiKeys.findById(input.apiKeyId);

      if (!apiKey || apiKey.getUserId() !== input.userId) {
        return null;
      }

      return {
        id: apiKey.getId(),
        name: apiKey.getName(),
        keyPrefix: apiKey.getKeyPrefix(),
        scopes: apiKey.getScopes(),
        status: apiKey.getStatus() as ApiKeyStatus,
        expiresAt: apiKey.getExpiresAt(),
        lastUsedAt: apiKey.getLastUsedAt(),
        revokedAt: apiKey.getRevokedAt(),
        createdAt: apiKey.getCreatedAt(),
      };
    });
  }
}
