export const AuditAction = {
  USER_CREATED: 'user.created',
  USER_UPDATED: 'user.updated',
  USER_DELETED: 'user.deleted',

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
} as const;

export type AuditAction = (typeof AuditAction)[keyof typeof AuditAction];
