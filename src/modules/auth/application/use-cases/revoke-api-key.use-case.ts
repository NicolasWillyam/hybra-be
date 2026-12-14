import { Inject, Injectable } from '@nestjs/common';

import {
  UNIT_OF_WORK,
  type UnitOfWork,
} from '../../../../shared/application/transaction/unit-of-work';
import { ApiKeyNotFoundError } from '../errors/api-key-not-found.error';
import { AuditLog } from '../../../audit-log/domain/entities/audit-log';
import { AuditAction } from '../../../audit-log/domain/constants/audit-action';
import {
  ID_GENERATOR,
  type IdGenerator,
} from '../../../../shared/application/ports/id-generator.port';

export interface RevokeApiKeyInput {
  userId: string;
  apiKeyId: string;
  ipAddress?: string | null;
  userAgent?: string | null;
}

@Injectable()
export class RevokeApiKeyUseCase {
  constructor(
    @Inject(UNIT_OF_WORK)
    private readonly unitOfWork: UnitOfWork,

    @Inject(ID_GENERATOR)
    private readonly idGenerator: IdGenerator,
  ) {}

  async execute(input: RevokeApiKeyInput): Promise<void> {
    await this.unitOfWork.execute(async (repositories) => {
      const apiKey = await repositories.apiKeys.findById(input.apiKeyId);

      if (!apiKey || apiKey.getUserId() !== input.userId) {
        throw new ApiKeyNotFoundError();
      }

      if (apiKey.isRevoked()) {
        return;
      }

      apiKey.revoke();

      await repositories.apiKeys.save(apiKey);

      const auditLog = AuditLog.create({
        id: this.idGenerator.generate(),
        actorUserId: input.userId,
        action: AuditAction.API_KEY_REVOKED,
        resourceType: 'api_key',
        resourceId: apiKey.getId(),
        metadata: {
          name: apiKey.getName(),
          keyPrefix: apiKey.getKeyPrefix(),
        },
        ipAddress: input.ipAddress ?? null,
        userAgent: input.userAgent ?? null,
      });

      await repositories.auditLogs.save(auditLog);
    });
  }
}
