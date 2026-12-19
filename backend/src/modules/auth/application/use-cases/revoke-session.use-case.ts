import { Inject, Injectable } from '@nestjs/common';
import {
  UNIT_OF_WORK,
  type UnitOfWork,
} from '../../../../shared/application/transaction/unit-of-work';
import { AuthorizationService } from '../../../authorization/application/services/authorization.service';
import { AuditLogService } from '../../../audit-log/application/services/audit-log.service';
import { SessionNotFoundError } from '../errors/session-not-found.error';
import { PermissionCode } from '../../../../shared/constants/permission-codes';
import { ForbiddenError } from '../../../../shared/application/errors/forbidden.error';
import { AuditLog } from '../../../audit-log/domain/entities/audit-log';
import { AuditAction } from '../../../audit-log/domain/constants/audit-action';
import {
  ID_GENERATOR,
  type IdGenerator,
} from '../../../../shared/application/ports/id-generator.port';

@Injectable()
export class RevokeSessionUseCase {
  constructor(
    @Inject(UNIT_OF_WORK)
    private readonly unitOfWork: UnitOfWork,

    @Inject(ID_GENERATOR)
    private readonly idGenerator: IdGenerator,

    private readonly authorizationService: AuthorizationService,
  ) {}

  async execute(input: {
    currentUserId: string;
    sessionId: string;
  }): Promise<void> {
    const session = await this.unitOfWork.execute(async (repositories) => {
      const session = await repositories.sessions.findById(input.sessionId);

      if (!session) {
        throw new SessionNotFoundError();
      }

      return session;
    });

    const isOwner = session.getUserId() === input.currentUserId;

    if (!isOwner) {
      const allowed = await this.authorizationService.hasPermission(
        input.currentUserId,
        PermissionCode.SESSIONS_REVOKE,
      );

      if (!allowed) {
        throw new ForbiddenError();
      }
    }

    await this.unitOfWork.execute(async (repositories) => {
      await repositories.sessions.revoke(
        session.getId(),
        isOwner ? 'user_revoked' : 'admin_revoked',
      );

      await repositories.auditLogs.save(
        AuditLog.create({
          id: this.idGenerator.generate(),
          actorUserId: input.currentUserId,
          action: AuditAction.SESSION_REVOKED,
          resourceType: 'session',
          resourceId: session.getId(),
          metadata: {
            targetUserId: session.getUserId(),
            reason: isOwner ? 'user_revoked' : 'admin_revoked',
          },
        }),
      );
    });
  }
}
