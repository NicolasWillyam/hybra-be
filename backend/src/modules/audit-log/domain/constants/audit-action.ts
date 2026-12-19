export const AuditAction = {
  USER_CREATED: 'user.created',
  USER_UPDATED: 'user.updated',
  USER_DELETED: 'user.deleted',
  USER_PASSWORD_CHANGED: 'user.password_changed',

  ROLE_CREATED: 'role.created',
  ROLE_UPDATED: 'role.updated',
  ROLE_DELETED: 'role.deleted',

  ROLE_ASSIGNED: 'role.assigned',
  ROLE_REMOVED: 'role.removed',

  ROLE_PERMISSIONS_UPDATED: 'role.permissions_updated',

  SESSION_REVOKED: 'session.revoked',
  SESSIONS_REVOKED: 'sessions.revoked',

  DEVICE_REVOKED: 'device.revoked',
  DEVICES_REVOKED: 'devices.revoked',

  LOGIN_SUCCESS: 'auth.login_success',
  LOGIN_FAILED: 'auth.login_failed',
  LOGOUT: 'auth.logout',
  REFRESH_TOKEN_REUSED: 'auth.refresh_token_reused',

  EMAIL_VERIFIED: 'user.email_verified',
  PASSWORD_RESET: 'user.password_reset',

  API_KEY_CREATED: 'api_key.created',
  API_KEY_REVOKED: 'api_key.revoked',
} as const;

export type AuditAction = (typeof AuditAction)[keyof typeof AuditAction];
