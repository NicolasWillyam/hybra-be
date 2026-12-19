import { LoginAttempt } from '../entities/login-attempt.entity';

export const LOGIN_ATTEMPT_REPOSITORY = Symbol('LOGIN_ATTEMPT_REPOSITORY');

export interface LoginAttemptRepository {
  save(attempt: LoginAttempt): Promise<LoginAttempt>;

  countRecentFailuresByEmail(email: string, since: Date): Promise<number>;

  countRecentFailuresByIp(ipAddress: string, since: Date): Promise<number>;

  deleteOlderThan(before: Date): Promise<number>;
}
