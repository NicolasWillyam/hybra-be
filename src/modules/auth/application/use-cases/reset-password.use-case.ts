import { Inject, Injectable } from '@nestjs/common';
import {
  UNIT_OF_WORK,
  type UnitOfWork,
} from '../../../../shared/application/transaction/unit-of-work';
import {
  PASSWORD_HASHER,
  type PasswordHasher,
} from '../ports/password-hasher.port';
import {
  SECURE_TOKEN_GENERATOR,
  type SecureTokenGenerator,
} from '../ports/secure-token-generator.port';
import {
  ID_GENERATOR,
  type IdGenerator,
} from '../../../../shared/application/ports/id-generator.port';
import { VerificationTokenType } from '../../domain/enums/verification-token-type.enum';
import { InvalidPasswordResetTokenError } from '../errors/invalid-password-reset-token.error';
import { AuditLog } from '../../../audit-log/domain/entities/audit-log';
import { AuditAction } from '../../../audit-log/domain/constants/audit-action';

@Injectable()
export class ResetPasswordUseCase {
  constructor(
    @Inject(UNIT_OF_WORK)
    private readonly unitOfWork: UnitOfWork,

    @Inject(PASSWORD_HASHER)
    private readonly passwordHasher: PasswordHasher,

    @Inject(SECURE_TOKEN_GENERATOR)
    private readonly tokenGenerator: SecureTokenGenerator,

    @Inject(ID_GENERATOR)
    private readonly idGenerator: IdGenerator,
  ) {}

  async execute(input: { token: string; newPassword: string }): Promise<void> {
    const tokenHash = this.tokenGenerator.hash(input.token);

    const token = await this.unitOfWork.execute((repositories) =>
      repositories.verificationTokens.findByTokenHash(tokenHash),
    );

    if (
      !token ||
      token.getType() !== VerificationTokenType.PASSWORD_RESET ||
      !token.isUsable()
    ) {
      throw new InvalidPasswordResetTokenError();
    }

    const user = await this.unitOfWork.execute((repositories) =>
      repositories.users.findById(token.getUserId()),
    );

    if (!user) {
      throw new InvalidPasswordResetTokenError();
    }

    const passwordHash = await this.passwordHasher.hash(input.newPassword);

    await this.unitOfWork.execute(async (repositories) => {
      token.consume();

      user.changePassword(passwordHash);

      await repositories.users.save(user);

      await repositories.verificationTokens.save(token);

      await repositories.sessions.revokeAllByUserId(
        user.getId(),
        '',
        'password_reset',
      );

      await repositories.sessionTokens.revokeAllByUserId(user.getId(), '');

      await repositories.auditLogs.save(
        AuditLog.create({
          id: this.idGenerator.generate(),
          actorUserId: user.getId(),
          action: AuditAction.PASSWORD_RESET,
          resourceType: 'user',
          resourceId: user.getId(),
          metadata: {
            revokedAllSessions: true,
          },
        }),
      );
    });
  }
}
