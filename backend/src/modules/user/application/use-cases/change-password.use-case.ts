import { Inject, Injectable } from '@nestjs/common';
import {
  UNIT_OF_WORK,
  type UnitOfWork,
} from '../../../../shared/application/transaction/unit-of-work';
import {
  PASSWORD_HASHER,
  type PasswordHasher,
} from '../../../auth/application/ports/password-hasher.port';
import {
  ID_GENERATOR,
  type IdGenerator,
} from '../../../../shared/application/ports/id-generator.port';
import { UserNotFoundError } from '../errors/user-not-found.error';
import { InvalidCurrentPasswordError } from '../errors/invalid-current-password.error';
import { AuditLog } from '../../../audit-log/domain/entities/audit-log';
import { AuditAction } from '../../../audit-log/domain/constants/audit-action';

@Injectable()
export class ChangePasswordUseCase {
  constructor(
    @Inject(UNIT_OF_WORK)
    private readonly unitOfWork: UnitOfWork,

    @Inject(PASSWORD_HASHER)
    private readonly passwordHasher: PasswordHasher,

    @Inject(ID_GENERATOR)
    private readonly idGenerator: IdGenerator,
  ) {}

  async execute(input: {
    userId: string;
    currentSessionId: string;
    currentPassword: string;
    newPassword: string;
  }): Promise<void> {
    if (input.currentPassword === input.newPassword) {
      throw new Error('New password must be different from current password');
    }

    const user = await this.unitOfWork.execute(async (repositories) => {
      return repositories.users.findById(input.userId);
    });

    if (!user) {
      throw new UserNotFoundError();
    }

    const passwordHash = user.getPasswordHash();

    if (!passwordHash) {
      throw new InvalidCurrentPasswordError();
    }

    const valid = await this.passwordHasher.verify(
      input.currentPassword,
      passwordHash,
    );

    if (!valid) {
      throw new InvalidCurrentPasswordError();
    }

    const newPasswordHash = await this.passwordHasher.hash(input.newPassword);

    await this.unitOfWork.execute(async (repositories) => {
      await repositories.users.updatePassword(input.userId, newPasswordHash);

      await repositories.sessions.revokeAllByUserId(
        input.userId,
        'password_changed',
        input.currentSessionId,
      );

      await repositories.sessionTokens.revokeAllByUserId(
        input.userId,
        input.currentSessionId,
      );

      await repositories.auditLogs.save(
        AuditLog.create({
          id: this.idGenerator.generate(),
          actorUserId: input.userId,
          action: AuditAction.USER_PASSWORD_CHANGED,
          resourceType: 'user',
          resourceId: input.userId,
          metadata: {
            revokedOtherSessions: true,
          },
        }),
      );
    });
  }
}
