import { ForbiddenException, Inject, Injectable } from '@nestjs/common';

import {
  UNIT_OF_WORK,
  type UnitOfWork,
} from '../../../../shared/application/transaction/unit-of-work';

import { ID_GENERATOR, type IdGenerator } from '../ports/id-generator.port';

import {
  SECURE_TOKEN_GENERATOR,
  type SecureTokenGenerator,
} from '../ports/secure-token-generator.port';

import { AuthorizationService } from '../../../authorization/application/services/authorization.service';

import { ApiKey } from '../../domain/entities/api-key.entity';
import { AuditAction } from '../../../audit-log/domain/constants/audit-action';
import { AuditLogService } from '../../../audit-log/application/services/audit-log.service';
import { ForbiddenError } from '../../../../shared/application/errors/forbidden.error';
import { AuditLog } from '../../../audit-log/domain/entities/audit-log';

export interface CreateApiKeyInput {
  userId: string;
  name: string;
  scopes: string[];
  expiresAt?: Date | null;
  ipAddress?: string | null;
  userAgent?: string | null;
}

export interface CreateApiKeyOutput {
  id: string;
  name: string;
  key?: string;
  keyPrefix: string;
  scopes: string[];
  expiresAt: Date | null;
  createdAt: Date;
}

@Injectable()
export class CreateApiKeyUseCase {
  constructor(
    @Inject(UNIT_OF_WORK)
    private readonly unitOfWork: UnitOfWork,

    @Inject(ID_GENERATOR)
    private readonly idGenerator: IdGenerator,

    @Inject(SECURE_TOKEN_GENERATOR)
    private readonly secureTokenGenerator: SecureTokenGenerator,

    private readonly authorizationService: AuthorizationService,
  ) {}

  async execute(input: CreateApiKeyInput) {
    const scopes = [...new Set(input.scopes)];

    for (const scope of scopes) {
      const allowed = await this.authorizationService.hasPermission(
        input.userId,
        scope,
      );

      if (!allowed) {
        throw new ForbiddenException(
          `You do not have permission to grant scope: ${scope}.`,
        );
      }
    }

    const rawSecret = this.secureTokenGenerator.generate();
    const key = `ak_live_${rawSecret}`;

    const keyPrefix = key.slice(0, 16);
    const keyHash = this.secureTokenGenerator.hash(key);

    const apiKey = ApiKey.create({
      id: this.idGenerator.generate(),
      userId: input.userId,
      name: input.name.trim(),
      keyPrefix,
      keyHash,
      scopes,
      expiresAt: input.expiresAt ?? null,
    });

    const result = await this.unitOfWork.execute(async (repositories) => {
      const saved = await repositories.apiKeys.save(apiKey);

      const auditLog = AuditLog.create({
        id: this.idGenerator.generate(),
        actorUserId: input.userId,
        action: AuditAction.API_KEY_CREATED,
        resourceType: 'api_key',
        resourceId: saved.getId(),
        metadata: {
          name: saved.getName(),
          keyPrefix: saved.getKeyPrefix(),
          scopes: saved.getScopes(),
          expiresAt: saved.getExpiresAt()?.toISOString() ?? null,
        },
        ipAddress: input.ipAddress ?? null,
        userAgent: input.userAgent ?? null,
      });

      await repositories.auditLogs.save(auditLog);

      return saved;
    });

    return {
      id: result.getId(),
      name: result.getName(),
      key,
      keyPrefix: result.getKeyPrefix(),
      scopes: result.getScopes(),
      expiresAt: result.getExpiresAt(),
      createdAt: result.getCreatedAt(),
    };
  }
}
