export enum LoginAttemptResult {
  SUCCESS = 'success',
  USER_NOT_FOUND = 'user_not_found',
  USER_INACTIVE = 'user_inactive',
  INVALID_PASSWORD = 'invalid_password',
  ACCOUNT_LOCKED = 'account_locked',
  RATE_LIMITED = 'rate_limited',
}
