import { Inject, Injectable } from '@nestjs/common';

import {
  UNIT_OF_WORK,
  type UnitOfWork,
} from '../../../../shared/application/transaction/unit-of-work';

import { ApiKeyStatus } from '../../domain/enums/api-key-status.enum';

export interface ListApiKeysInput {
  userId: string;
  offset: number;
  limit: number;
}

export interface ListApiKeysItem {
  id: string;
  name: string;
  keyPrefix: string;
  scopes: string[];
  status: ApiKeyStatus;
  expiresAt: Date | null;
  lastUsedAt: Date | null;
  revokedAt: Date | null;
  createdAt: Date;
}

export interface ListApiKeysOutput {
  items: ListApiKeysItem[];
  total: number;
}

@Injectable()
export class ListApiKeysUseCase {
  constructor(
    @Inject(UNIT_OF_WORK)
    private readonly unitOfWork: UnitOfWork,
  ) {}

  async execute(input: ListApiKeysInput): Promise<ListApiKeysOutput> {
    return this.unitOfWork.execute(async (repositories) => {
      const result = await repositories.apiKeys.findManyByUserId({
        userId: input.userId,
        offset: input.offset,
        limit: input.limit,
      });

      return {
        items: result.items.map((apiKey) => ({
          id: apiKey.getId(),
          name: apiKey.getName(),
          keyPrefix: apiKey.getKeyPrefix(),
          scopes: apiKey.getScopes(),
          status: apiKey.getStatus(),
          expiresAt: apiKey.getExpiresAt(),
          lastUsedAt: apiKey.getLastUsedAt(),
          revokedAt: apiKey.getRevokedAt(),
          createdAt: apiKey.getCreatedAt(),
        })),
        total: result.total,
      };
    });
  }
}
