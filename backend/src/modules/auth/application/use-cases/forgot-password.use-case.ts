import { Inject, Injectable } from '@nestjs/common';
import {
  UNIT_OF_WORK,
  type UnitOfWork,
} from '../../../../shared/application/transaction/unit-of-work';

import { VerificationToken } from '../../domain/entities/verification-token.entity';
import { VerificationTokenType } from '../../domain/enums/verification-token-type.enum';
import {
  SECURE_TOKEN_GENERATOR,
  type SecureTokenGenerator,
} from '../ports/secure-token-generator.port';
import {
  ID_GENERATOR,
  type IdGenerator,
} from '../../../../shared/application/ports/id-generator.port';
import {
  EMAIL_PROVIDER,
  type EmailProvider,
} from '../ports/email-provider.port';

@Injectable()
export class ForgotPasswordUseCase {
  constructor(
    @Inject(UNIT_OF_WORK)
    private readonly unitOfWork: UnitOfWork,

    @Inject(SECURE_TOKEN_GENERATOR)
    private readonly tokenGenerator: SecureTokenGenerator,

    @Inject(ID_GENERATOR)
    private readonly idGenerator: IdGenerator,

    @Inject(EMAIL_PROVIDER)
    private readonly emailProvider: EmailProvider,
  ) {}

  async execute(input: { email: string }): Promise<void> {
    const email = input.email.trim().toLowerCase();

    const user = await this.unitOfWork.execute((repositories) =>
      repositories.users.findByEmail(email),
    );

    if (!user) {
      return;
    }

    if (user.isEmailVerified() === false) {
      return;
    }

    const token = this.tokenGenerator.generate();
    const tokenHash = this.tokenGenerator.hash(token);

    await this.unitOfWork.execute(async (repositories) => {
      await repositories.verificationTokens.revokeActiveByUserIdAndType(
        user.getId(),
        VerificationTokenType.PASSWORD_RESET,
      );

      const resetToken = VerificationToken.create({
        id: this.idGenerator.generate(),
        userId: user.getId(),
        tokenHash,
        type: VerificationTokenType.PASSWORD_RESET,
        expiresAt: new Date(Date.now() + 15 * 60 * 1000),
      });

      await repositories.verificationTokens.save(resetToken);
    });

    // TODO: Reopen when deploy
    // await this.emailProvider.sendPasswordResetEmail({
    //   email: user.getEmail(),
    //   token,
    // });
  }
}
