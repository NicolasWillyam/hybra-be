import { DataSource } from 'typeorm';
import { randomUUID } from 'crypto';

const permissions = [
  // Users
  {
    code: 'users.read',
    resource: 'users',
    action: 'read',
    description: 'Read users',
  },
  {
    code: 'users.create',
    resource: 'users',
    action: 'create',
    description: 'Create users',
  },
  {
    code: 'users.update',
    resource: 'users',
    action: 'update',
    description: 'Update users',
  },
  {
    code: 'users.delete',
    resource: 'users',
    action: 'delete',
    description: 'Delete users',
  },
  {
    code: 'users.manage_roles',
    resource: 'users',
    action: 'manage_roles',
    description: 'Manage user roles',
  },

  // Projects
  {
    code: 'projects.read',
    resource: 'projects',
    action: 'read',
    description: 'Read projects',
  },
  {
    code: 'projects.create',
    resource: 'projects',
    action: 'create',
    description: 'Create projects',
  },
  {
    code: 'projects.update',
    resource: 'projects',
    action: 'update',
    description: 'Update projects',
  },
  {
    code: 'projects.delete',
    resource: 'projects',
    action: 'delete',
    description: 'Delete projects',
  },
  {
    code: 'projects.manage_members',
    resource: 'projects',
    action: 'manage_members',
    description: 'Manage project members',
  },
  ...[
    ['boards.read','boards','read'],['boards.create','boards','create'],['boards.update','boards','update'],['boards.delete','boards','delete'],
    ['issues.read','issues','read'],['issues.create','issues','create'],['issues.update','issues','update'],['issues.delete','issues','delete'],['issues.transition','issues','transition'],
    ['issues.comments.create','issues.comments','create'],['issues.comments.update','issues.comments','update'],['issues.comments.delete','issues.comments','delete'],
    ['issues.worklogs.create','issues.worklogs','create'],['issues.worklogs.update','issues.worklogs','update'],['issues.worklogs.delete','issues.worklogs','delete'],
    ['sprints.read','sprints','read'],['sprints.create','sprints','create'],['sprints.update','sprints','update'],['sprints.start','sprints','start'],['sprints.complete','sprints','complete'],['sprints.delete','sprints','delete'],
    ['project.settings.manage','project.settings','manage'],
  ].map(([code,resource,action])=>({code,resource,action,description:`${action} ${resource}`})),

  // Roles
  {
    code: 'roles.read',
    resource: 'roles',
    action: 'read',
  },
  {
    code: 'roles.create',
    resource: 'roles',
    action: 'create',
  },
  {
    code: 'roles.update',
    resource: 'roles',
    action: 'update',
  },
  {
    code: 'roles.delete',
    resource: 'roles',
    action: 'delete',
  },

  // Sessions
  {
    code: 'sessions.read',
    resource: 'sessions',
    action: 'read',
    description: 'Read sessions',
  },
  {
    code: 'sessions.revoke',
    resource: 'sessions',
    action: 'revoke',
    description: 'Revoke sessions',
  },

  // Audit logs
  {
    code: 'audit_logs.read',
    resource: 'audit_logs',
    action: 'read',
    description: 'Read audit logs',
  },
];

const roles = [
  {
    code: 'user',
    name: 'User',
    description: 'Default application user',
    isSystem: true,
  },
  {
    code: 'admin',
    name: 'Administrator',
    description: 'System administrator',
    isSystem: true,
  },
];

export async function seedAuthorization(dataSource: DataSource): Promise<void> {
  const permissionRepository = dataSource.getRepository('permissions');
  const roleRepository = dataSource.getRepository('roles');
  const rolePermissionRepository = dataSource.getRepository('role_permissions');

  for (const permission of permissions) {
    await permissionRepository.upsert(
      {
        id: randomUUID(),
        ...permission,
      },
      ['code'],
    );
  }

  for (const role of roles) {
    await roleRepository.upsert(
      {
        id: randomUUID(),
        ...role,
      },
      ['code'],
    );
  }

  const userRole = await roleRepository.findOne({
    where: { code: 'user' },
  });

  const adminRole = await roleRepository.findOne({
    where: { code: 'admin' },
  });

  if (!userRole || !adminRole) {
    throw new Error('Required authorization roles were not created');
  }

  const allPermissions = await permissionRepository.find();

  const userPermissionCodes = [
    'users.read',
    'sessions.read',
    'projects.create',
    'projects.read',
    // Project-level authorization still checks membership/admin before these
    // writes; global RBAC must allow Workspace/Project owners to reach it.
    'projects.update',
    'projects.manage_members',
    'boards.read','boards.create','boards.update',
    'issues.read','issues.create','issues.update','issues.transition',
    'issues.comments.create','issues.comments.update','issues.comments.delete',
    'issues.worklogs.create','issues.worklogs.update','issues.worklogs.delete',
    'sprints.read','sprints.create','sprints.update','sprints.start','sprints.complete',
    'project.settings.manage',
  ];

  const userPermissions = allPermissions.filter((permission) =>
    userPermissionCodes.includes(permission.code),
  );

  for (const permission of userPermissions) {
    await rolePermissionRepository.upsert(
      {
        roleId: userRole.id,
        permissionId: permission.id,
      },
      ['roleId', 'permissionId'],
    );
  }

  for (const permission of allPermissions) {
    await rolePermissionRepository.upsert(
      {
        roleId: adminRole.id,
        permissionId: permission.id,
      },
      ['roleId', 'permissionId'],
    );
  }
}
