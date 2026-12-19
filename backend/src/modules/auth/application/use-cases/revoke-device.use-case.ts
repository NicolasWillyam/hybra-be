import { Inject, Injectable } from '@nestjs/common';
import {
  UNIT_OF_WORK,
  type UnitOfWork,
} from '../../../../shared/application/transaction/unit-of-work';
import {
  ID_GENERATOR,
  type IdGenerator,
} from '../../../../shared/application/ports/id-generator.port';
import { AuthorizationService } from '../../../authorization/application/services/authorization.service';
import { PermissionCode } from '../../../../shared/constants/permission-codes';
import { ForbiddenError } from '../../../../shared/application/errors/forbidden.error';
import { AuditLog } from '../../../audit-log/domain/entities/audit-log';
import { AuditAction } from '../../../audit-log/domain/constants/audit-action';
import { DeviceNotFoundError } from '../errors/device-not-found.error';
import {
  DEVICE_REPOSITORY,
  type DeviceRepository,
} from '../../domain/repositories/device.repository';

@Injectable()
export class RevokeDeviceUseCase {
  constructor(
    @Inject(UNIT_OF_WORK)
    private readonly unitOfWork: UnitOfWork,

    @Inject(DEVICE_REPOSITORY)
    private readonly deviceRepository: DeviceRepository,

    private readonly authorizationService: AuthorizationService,

    @Inject(ID_GENERATOR)
    private readonly idGenerator: IdGenerator,
  ) {}

  async execute(input: {
    currentUserId: string;
    deviceId: string;
  }): Promise<void> {
    const device = await this.deviceRepository.findById(input.deviceId);

    if (!device) {
      throw new DeviceNotFoundError();
    }

    const isOwner = device.getUserId() === input.currentUserId;

    if (!isOwner) {
      const allowed = await this.authorizationService.hasPermission(
        input.currentUserId,
        PermissionCode.DEVICES_REVOKE,
      );

      if (!allowed) {
        throw new ForbiddenError();
      }
    }

    await this.unitOfWork.execute(async (repositories) => {
      await repositories.devices.revoke(device.getId());

      await repositories.sessions.revokeAllByDeviceId(
        device.getId(),
        isOwner ? 'device_revoked' : 'admin_device_revoked',
      );

      await repositories.sessionTokens.revokeAllByDeviceId(device.getId());

      await repositories.auditLogs.save(
        AuditLog.create({
          id: this.idGenerator.generate(),
          actorUserId: input.currentUserId,
          action: AuditAction.DEVICE_REVOKED,
          resourceType: 'device',
          resourceId: device.getId(),
          metadata: {
            targetUserId: device.getUserId(),
            reason: isOwner ? 'device_revoked' : 'admin_device_revoked',
          },
        }),
      );
    });
  }
}
