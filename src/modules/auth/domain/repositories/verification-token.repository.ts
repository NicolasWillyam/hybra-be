import { VerificationToken } from '../entities/verification-token.entity';

export const VERIFICATION_TOKEN_REPOSITORY = Symbol(
  'VERIFICATION_TOKEN_REPOSITORY',
);

export interface VerificationTokenRepository {
  findByTokenHash(tokenHash: string): Promise<VerificationToken | null>;

  save(token: VerificationToken): Promise<VerificationToken>;

  consume(id: string): Promise<void>;

  revokeActiveByUserIdAndType(userId: string, type: string): Promise<number>;
}
