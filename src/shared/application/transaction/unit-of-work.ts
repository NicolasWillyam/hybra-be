import { AuditLogRepository } from '../../../modules/audit-log/domain/repositories/audit-log.repository';
import { ApiKeyRepository } from '../../../modules/auth/application/ports/api-key-repository.port';
import { SecurityEventRepository } from '../../../modules/auth/application/ports/security-event-repository.port';
import { DeviceRepository } from '../../../modules/auth/domain/repositories/device.repository';
import { LoginAttemptRepository } from '../../../modules/auth/domain/repositories/login-attempt.repository';
import { SessionTokenRepository } from '../../../modules/auth/domain/repositories/session-token.repository';
import { SessionRepository } from '../../../modules/auth/domain/repositories/session.repository';
import { VerificationTokenRepository } from '../../../modules/auth/domain/repositories/verification-token.repository';
import { PermissionRepository } from '../../../modules/authorization/domain/repositories/permission.repository';
import { RolePermissionRepository } from '../../../modules/authorization/domain/repositories/role-permission.repository';
import { RoleRepository } from '../../../modules/authorization/domain/repositories/role.repository';
import { UserRoleRepository } from '../../../modules/authorization/domain/repositories/user-role.repository';
import { UserProfileRepository } from '../../../modules/user/domain/repositories/user-profile.repository';
import { UserRepository } from '../../../modules/user/domain/repositories/user.repository';

export interface TransactionRepositories {
  users: UserRepository;
  userProfiles: UserProfileRepository;

  roles: RoleRepository;
  permissions: PermissionRepository;

  userRoles: UserRoleRepository;
  rolePermissions: RolePermissionRepository;

  devices: DeviceRepository;
  sessions: SessionRepository;
  sessionTokens: SessionTokenRepository;

  loginAttempts: LoginAttemptRepository;

  // TODO
  // securityEvents: SecurityEventRepository;

  auditLogs: AuditLogRepository;
  verificationTokens: VerificationTokenRepository;

  apiKeys: ApiKeyRepository;
}

export const UNIT_OF_WORK = Symbol('UNIT_OF_WORK');

export interface UnitOfWork {
  execute<T>(
    work: (repositories: TransactionRepositories) => Promise<T>,
  ): Promise<T>;
}
