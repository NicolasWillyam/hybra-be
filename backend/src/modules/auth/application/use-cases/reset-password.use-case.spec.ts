import { ResetPasswordUseCase } from './reset-password.use-case';
import { VerificationToken } from '../../domain/entities/verification-token.entity';
import { VerificationTokenType } from '../../domain/enums/verification-token-type.enum';
import { InvalidPasswordResetTokenError } from '../errors/invalid-password-reset-token.error';
import { User } from '../../../user/domain/entities/user.entity';
import { UserStatus } from '../../../user/domain/enums/user-status.enum';

describe('ResetPasswordUseCase', () => {
  const token = VerificationToken.create({
    id: 'verification-token-id',
    userId: 'user-id',
    tokenHash: 'one-way-token-hash',
    type: VerificationTokenType.PASSWORD_RESET,
    expiresAt: new Date(Date.now() + 60_000),
  });
  const user = User.create({
    id: 'user-id',
    email: 'person@example.com',
    passwordHash: 'old-password-hash',
    status: UserStatus.ACTIVE,
    emailVerified: true,
  });
  const repositories = {
    verificationTokens: {
      findByTokenHash: jest.fn(),
      save: jest.fn(),
    },
    users: { findById: jest.fn(), save: jest.fn() },
    sessions: { revokeAllByUserId: jest.fn() },
    sessionTokens: { revokeAllByUserId: jest.fn() },
    auditLogs: { save: jest.fn() },
  };
  const unitOfWork = {
    execute: jest.fn((work: (value: never) => Promise<unknown>) =>
      work(repositories as never),
    ),
  };
  const passwordHasher = { hash: jest.fn(() => Promise.resolve('new-password-hash')) };
  const tokenGenerator = { hash: jest.fn(() => 'one-way-token-hash') };
  const idGenerator = { generate: jest.fn(() => 'audit-log-id') };

  let useCase: ResetPasswordUseCase;

  beforeEach(() => {
    jest.clearAllMocks();
    repositories.verificationTokens.findByTokenHash.mockResolvedValue(token);
    repositories.users.findById.mockResolvedValue(user);
    passwordHasher.hash.mockResolvedValue('new-password-hash');
    tokenGenerator.hash.mockReturnValue('one-way-token-hash');
    idGenerator.generate.mockReturnValue('audit-log-id');
    unitOfWork.execute.mockImplementation((work) =>
      work(repositories as never),
    );
    useCase = new ResetPasswordUseCase(
      unitOfWork as never,
      passwordHasher,
      tokenGenerator as never,
      idGenerator,
    );
  });

  it('consumes the token, changes the password, revokes sessions, and audits the reset', async () => {
    await useCase.execute({
      token: 'one-time-reset-token',
      newPassword: 'a-new-long-password',
    });

    expect(tokenGenerator.hash).toHaveBeenCalledWith('one-time-reset-token');
    expect(passwordHasher.hash).toHaveBeenCalledWith('a-new-long-password');
    expect(token.isConsumed()).toBe(true);
    expect(repositories.users.save).toHaveBeenCalledWith(user);
    expect(repositories.verificationTokens.save).toHaveBeenCalledWith(token);
    expect(repositories.sessions.revokeAllByUserId).toHaveBeenCalledWith(
      'user-id',
      'password_reset',
    );
    expect(repositories.sessionTokens.revokeAllByUserId).toHaveBeenCalledWith(
      'user-id',
    );
    expect(repositories.auditLogs.save).toHaveBeenCalledWith(
      expect.objectContaining({}),
    );
  });

  it('rejects an expired reset token without changing credentials or sessions', async () => {
    const expiredToken = VerificationToken.create({
      id: 'expired-token-id',
      userId: 'user-id',
      tokenHash: 'one-way-token-hash',
      type: VerificationTokenType.PASSWORD_RESET,
      expiresAt: new Date(Date.now() - 1),
    });
    repositories.verificationTokens.findByTokenHash.mockResolvedValue(
      expiredToken,
    );

    await expect(
      useCase.execute({
        token: 'one-time-reset-token',
        newPassword: 'a-new-long-password',
      }),
    ).rejects.toBeInstanceOf(InvalidPasswordResetTokenError);

    expect(passwordHasher.hash).not.toHaveBeenCalled();
    expect(repositories.sessions.revokeAllByUserId).not.toHaveBeenCalled();
    expect(repositories.sessionTokens.revokeAllByUserId).not.toHaveBeenCalled();
  });

  it('rejects missing, consumed, and wrong-purpose tokens', async () => {
    const consumedToken = VerificationToken.create({
      id: 'consumed-token-id',
      userId: 'user-id',
      tokenHash: 'one-way-token-hash',
      type: VerificationTokenType.PASSWORD_RESET,
      expiresAt: new Date(Date.now() + 60_000),
    });
    consumedToken.consume();
    const verificationToken = VerificationToken.create({
      id: 'verification-token-id',
      userId: 'user-id',
      tokenHash: 'one-way-token-hash',
      type: VerificationTokenType.EMAIL_VERIFICATION,
      expiresAt: new Date(Date.now() + 60_000),
    });

    for (const invalidToken of [null, consumedToken, verificationToken]) {
      repositories.verificationTokens.findByTokenHash.mockResolvedValueOnce(
        invalidToken,
      );
      await expect(
        useCase.execute({
          token: 'one-time-reset-token',
          newPassword: 'a-new-long-password',
        }),
      ).rejects.toBeInstanceOf(InvalidPasswordResetTokenError);
    }

    expect(passwordHasher.hash).not.toHaveBeenCalled();
    expect(repositories.sessions.revokeAllByUserId).not.toHaveBeenCalled();
    expect(repositories.sessionTokens.revokeAllByUserId).not.toHaveBeenCalled();
  });
});
