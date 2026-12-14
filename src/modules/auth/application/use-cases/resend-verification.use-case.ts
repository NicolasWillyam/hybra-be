import { Inject, Injectable } from '@nestjs/common';
import {
  UNIT_OF_WORK,
  type UnitOfWork,
} from '../../../../shared/application/transaction/unit-of-work';
import {
  REFRESH_TOKEN_GENERATOR,
  type RefreshTokenGenerator,
} from '../ports/refresh-token-generator.port';
import { ID_GENERATOR } from '../ports/id-generator.port';
import { type IdGenerator } from '../../../../shared/application/ports/id-generator.port';
import {
  EMAIL_PROVIDER,
  type EmailProvider,
} from '../ports/email-provider.port';
import { VerificationTokenType } from '../../domain/enums/verification-token-type.enum';
import { VerificationToken } from '../../domain/entities/verification-token.entity';

@Injectable()
export class ResendVerificationUseCase {
  constructor(
    @Inject(UNIT_OF_WORK)
    private readonly unitOfWork: UnitOfWork,

    @Inject(REFRESH_TOKEN_GENERATOR)
    private readonly tokenGenerator: RefreshTokenGenerator,

    @Inject(ID_GENERATOR)
    private readonly idGenerator: IdGenerator,

    @Inject(EMAIL_PROVIDER)
    private readonly emailProvider: EmailProvider,
  ) {}

  async execute(input: { email: string }): Promise<void> {
    const user = await this.unitOfWork.execute((repositories) =>
      repositories.users.findByEmail(input.email.trim().toLowerCase()),
    );

    console.log('user', user);

    if (!user || user.isEmailVerified()) {
      return;
    }

    const token = this.tokenGenerator.generate();
    const tokenHash = this.tokenGenerator.hash(token);

    console.log(token);

    await this.unitOfWork.execute(async (repositories) => {
      await repositories.verificationTokens.revokeActiveByUserIdAndType(
        user.getId(),
        VerificationTokenType.EMAIL_VERIFICATION,
      );

      const verificationToken = VerificationToken.create({
        id: this.idGenerator.generate(),
        userId: user.getId(),
        tokenHash,
        type: VerificationTokenType.EMAIL_VERIFICATION,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      });

      await repositories.verificationTokens.save(verificationToken);
    });

    await this.emailProvider.sendVerificationEmail({
      email: user.getEmail(),
      token,
    });
  }
}
