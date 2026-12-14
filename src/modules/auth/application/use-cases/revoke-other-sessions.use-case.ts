import { Inject, Injectable } from '@nestjs/common';
import {
  UNIT_OF_WORK,
  type UnitOfWork,
} from '../../../../shared/application/transaction/unit-of-work';
import {
  ID_GENERATOR,
  type IdGenerator,
} from '../../../../shared/application/ports/id-generator.port';
import { AuditLog } from '../../../audit-log/domain/entities/audit-log';
import { AuditAction } from '../../../audit-log/domain/constants/audit-action';

@Injectable()
export class RevokeOtherSessionsUseCase {
  constructor(
    @Inject(UNIT_OF_WORK)
    private readonly unitOfWork: UnitOfWork,

    @Inject(ID_GENERATOR)
    private readonly idGenerator: IdGenerator,
  ) {}

  async execute(input: {
    currentUserId: string;
    currentSessionId: string;
  }): Promise<{ revokedCount: number }> {
    return this.unitOfWork.execute(async (repositories) => {
      const revokedCount = await repositories.sessions.revokeAllByUserId(
        input.currentUserId,
        'user_revoked_all_other_sessions',
        input.currentSessionId,
      );

      await repositories.sessions.revokeAllByUserId(
        input.currentUserId,
        input.currentSessionId,
        'user_revoked_all_other_sessions',
      );

      await repositories.sessionTokens.revokeAllByUserId(
        input.currentUserId,
        input.currentSessionId,
      );

      await repositories.auditLogs.save(
        AuditLog.create({
          id: this.idGenerator.generate(),
          actorUserId: input.currentUserId,
          action: AuditAction.SESSIONS_REVOKED,
          resourceType: 'session',
          metadata: {
            revokedCount,
            exceptSessionId: input.currentSessionId,
          },
        }),
      );

      return {
        revokedCount,
      };
    });
  }
}
