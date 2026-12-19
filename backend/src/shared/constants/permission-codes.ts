export const PermissionCode = {
  USERS_READ: 'users.read',
  USERS_CREATE: 'users.create',
  USERS_UPDATE: 'users.update',
  USERS_DELETE: 'users.delete',
  USERS_MANAGE_ROLES: 'users.manage_roles',

  SESSIONS_READ: 'sessions.read',
  SESSIONS_REVOKE: 'sessions.revoke',

  DEVICES_READ: 'devices.read',
  DEVICES_REVOKE: 'devices.revoke',

  AUDIT_LOGS_READ: 'audit_logs.read',

  ROLES_READ: 'roles.read',
  ROLES_CREATE: 'roles.create',
  ROLES_UPDATE: 'roles.update',
  ROLES_DELETE: 'roles.delete',

  API_KEYS_READ: 'api_keys.read',
  API_KEYS_CREATE: 'api_keys.create',
  API_KEYS_REVOKE: 'api_keys.revoke',

  PROJECTS_READ: 'projects.read',
  PROJECTS_CREATE: 'projects.create',
  PROJECTS_UPDATE: 'projects.update',
  PROJECTS_DELETE: 'projects.delete',
  PROJECTS_MANAGE_MEMBERS: 'projects.manage_members',

  BOARDS_READ: 'boards.read',
  BOARDS_CREATE: 'boards.create',
  BOARDS_UPDATE: 'boards.update',
  BOARDS_DELETE: 'boards.delete',
  ISSUES_READ: 'issues.read',
  ISSUES_CREATE: 'issues.create',
  ISSUES_UPDATE: 'issues.update',
  ISSUES_DELETE: 'issues.delete',
  ISSUES_TRANSITION: 'issues.transition',
  ISSUES_COMMENTS_CREATE: 'issues.comments.create',
  ISSUES_COMMENTS_UPDATE: 'issues.comments.update',
  ISSUES_COMMENTS_DELETE: 'issues.comments.delete',
  ISSUES_WORKLOGS_CREATE: 'issues.worklogs.create',
  ISSUES_WORKLOGS_UPDATE: 'issues.worklogs.update',
  ISSUES_WORKLOGS_DELETE: 'issues.worklogs.delete',
  SPRINTS_READ: 'sprints.read',
  SPRINTS_CREATE: 'sprints.create',
  SPRINTS_UPDATE: 'sprints.update',
  SPRINTS_START: 'sprints.start',
  SPRINTS_COMPLETE: 'sprints.complete',
  SPRINTS_DELETE: 'sprints.delete',
  PROJECT_SETTINGS_MANAGE: 'project.settings.manage',
} as const;

export type PermissionCode =
  (typeof PermissionCode)[keyof typeof PermissionCode];
