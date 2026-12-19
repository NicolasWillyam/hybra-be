import { Inject, Injectable } from '@nestjs/common';
import {
  UNIT_OF_WORK,
  type UnitOfWork,
} from '../../../../shared/application/transaction/unit-of-work';
import { createHash } from 'crypto';
import { VerificationTokenType } from '../../domain/enums/verification-token-type.enum';
import { InvalidEmailVerificationTokenError } from '../errors/invalid-email-verification-token.error ';
import { UserStatus } from '../../../user/domain/enums/user-status.enum';
import { AuditLog } from '../../../audit-log/domain/entities/audit-log';
import {
  ID_GENERATOR,
  type IdGenerator,
} from '../../../../shared/application/ports/id-generator.port';

@Injectable()
export class VerifyEmailUseCase {
  constructor(
    @Inject(UNIT_OF_WORK)
    private readonly unitOfWork: UnitOfWork,

    @Inject(ID_GENERATOR)
    private readonly idGenerator: IdGenerator,
  ) {}

  async execute(input: { token: string }): Promise<void> {
    const tokenHash = createHash('sha256').update(input.token).digest('hex');

    await this.unitOfWork.execute(async (repositories) => {
      const token =
        await repositories.verificationTokens.findByTokenHash(tokenHash);

      if (
        !token ||
        token.getType() !== VerificationTokenType.EMAIL_VERIFICATION ||
        !token.isUsable()
      ) {
        throw new InvalidEmailVerificationTokenError();
      }

      const user = await repositories.users.findById(token.getUserId());

      if (!user) {
        throw new InvalidEmailVerificationTokenError();
      }

      user.verifyEmail();

      if (user.getStatus() === UserStatus.PENDING) {
        user.activate();
      }

      token.consume();

      await repositories.users.save(user);
      await repositories.verificationTokens.save(token);

      await repositories.auditLogs.save(
        AuditLog.create({
          id: this.idGenerator.generate(),
          actorUserId: user.getId(),
          action: 'user.email_verified',
          resourceType: 'user',
          resourceId: user.getId(),
        }),
      );
    });
  }
}
