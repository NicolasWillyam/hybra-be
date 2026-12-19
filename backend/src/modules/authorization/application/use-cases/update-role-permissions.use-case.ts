import { Inject, Injectable } from '@nestjs/common';

import {
  UNIT_OF_WORK,
  type UnitOfWork,
} from '../../../../shared/application/transaction/unit-of-work';

import {
  ID_GENERATOR,
  type IdGenerator,
} from '../../../../shared/application/ports/id-generator.port';

import { RoleNotFoundError } from '../errors/role-not-found.error';
import { SystemRoleError } from '../errors/system-role.error';
import { PermissionNotFoundError } from '../errors/permission-not-found';
import { AuditLog } from '../../../audit-log/domain/entities/audit-log';
import { AuditAction } from '../../../audit-log/domain/constants/audit-action';

@Injectable()
export class UpdateRolePermissionsUseCase {
  constructor(
    @Inject(UNIT_OF_WORK)
    private readonly unitOfWork: UnitOfWork,

    @Inject(ID_GENERATOR)
    private readonly idGenerator: IdGenerator,
  ) {}

  async execute(input: {
    actorUserId: string;
    roleId: string;
    permissionIds: string[];
  }): Promise<void> {
    const permissionIds = [...new Set(input.permissionIds)];

    await this.unitOfWork.execute(async (repositories) => {
      const role = await repositories.roles.findById(input.roleId);

      if (!role) {
        throw new RoleNotFoundError();
      }

      if (role.isSystemRole()) {
        throw new SystemRoleError();
      }

      for (const permissionId of permissionIds) {
        const permission =
          await repositories.permissions.findById(permissionId);

        if (!permission) {
          throw new PermissionNotFoundError();
        }
      }

      await repositories.rolePermissions.removeAllByRoleId(input.roleId);

      for (const permissionId of permissionIds) {
        await repositories.rolePermissions.assign(input.roleId, permissionId);
      }

      // audit logs
      await repositories.auditLogs.save(
        AuditLog.create({
          id: this.idGenerator.generate(),
          actorUserId: input.actorUserId,
          action: AuditAction.ROLE_PERMISSIONS_UPDATED,
          resourceType: 'role',
          resourceId: input.roleId,
          metadata: {
            permissionIds,
          },
        }),
      );
    });
  }
}
