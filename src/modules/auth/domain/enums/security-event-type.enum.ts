export enum SecurityEventType {
  LOGIN_SUCCESS = 'login_success',
  LOGIN_FAILED = 'login_failed',
  ACCOUNT_LOCKED = 'account_locked',
  LOGOUT = 'logout',
  REFRESH_TOKEN_REUSED = 'refresh_token_reused',
  PASSWORD_CHANGED = 'password_changed',
  PASSWORD_RESET = 'password_reset',
  EMAIL_VERIFIED = 'email_verified',
  DEVICE_REVOKED = 'device_revoked',
  SESSION_REVOKED = 'session_revoked',
  SUSPICIOUS_LOGIN = 'suspicious_login',
}
