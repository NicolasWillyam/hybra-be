import { ForgotPasswordUseCase } from './forgot-password.use-case';
import { VerificationTokenType } from '../../domain/enums/verification-token-type.enum';

describe('ForgotPasswordUseCase', () => {
  const user = {
    getId: jest.fn(() => 'user-id'),
    getEmail: jest.fn(() => 'person@example.com'),
    isEmailVerified: jest.fn(() => true),
  };
  const repositories = {
    users: { findByEmail: jest.fn() },
    verificationTokens: {
      revokeActiveByUserIdAndType: jest.fn(),
      save: jest.fn(),
    },
  };
  const unitOfWork = {
    execute: jest.fn((work: (value: never) => Promise<unknown>) =>
      work(repositories as never),
    ),
  };
  const tokenGenerator = {
    generate: jest.fn(() => 'one-time-reset-token'),
    hash: jest.fn(() => 'one-way-token-hash'),
  };
  const idGenerator = { generate: jest.fn(() => 'verification-token-id') };
  const emailProvider = { sendPasswordResetEmail: jest.fn() };

  let useCase: ForgotPasswordUseCase;

  beforeEach(() => {
    jest.clearAllMocks();
    user.getEmail.mockReturnValue('person@example.com');
    user.getId.mockReturnValue('user-id');
    user.isEmailVerified.mockReturnValue(true);
    repositories.users.findByEmail.mockResolvedValue(user);
    unitOfWork.execute.mockImplementation((work) =>
      work(repositories as never),
    );
    tokenGenerator.generate.mockReturnValue('one-time-reset-token');
    tokenGenerator.hash.mockReturnValue('one-way-token-hash');
    idGenerator.generate.mockReturnValue('verification-token-id');
    emailProvider.sendPasswordResetEmail.mockResolvedValue(undefined);

    useCase = new ForgotPasswordUseCase(
      unitOfWork as never,
      tokenGenerator as never,
      idGenerator,
      emailProvider as never,
    );
  });

  it('normalizes the address, stores only a hash, and sends the reset token', async () => {
    await useCase.execute({ email: '  PERSON@Example.com ' });

    expect(repositories.users.findByEmail).toHaveBeenCalledWith(
      'person@example.com',
    );
    expect(
      repositories.verificationTokens.revokeActiveByUserIdAndType,
    ).toHaveBeenCalledWith('user-id', VerificationTokenType.PASSWORD_RESET);

    const savedToken = repositories.verificationTokens.save.mock.calls[0][0];
    expect(savedToken.getTokenHash()).toBe('one-way-token-hash');
    expect(savedToken.getTokenHash()).not.toContain('one-time-reset-token');
    expect(savedToken.getType()).toBe(VerificationTokenType.PASSWORD_RESET);
    expect(savedToken.getExpiresAt().getTime()).toBeGreaterThan(Date.now());
    expect(emailProvider.sendPasswordResetEmail).toHaveBeenCalledWith({
      email: 'person@example.com',
      token: 'one-time-reset-token',
    });
  });

  it('does not create or send a token for an unknown address', async () => {
    repositories.users.findByEmail.mockResolvedValue(null);

    await useCase.execute({ email: 'unknown@example.com' });

    expect(repositories.verificationTokens.save).not.toHaveBeenCalled();
    expect(emailProvider.sendPasswordResetEmail).not.toHaveBeenCalled();
  });

  it('does not create or send a token for an unverified account', async () => {
    user.isEmailVerified.mockReturnValue(false);

    await useCase.execute({ email: 'person@example.com' });

    expect(repositories.verificationTokens.save).not.toHaveBeenCalled();
    expect(emailProvider.sendPasswordResetEmail).not.toHaveBeenCalled();
  });
});
