import { Inject, Injectable } from '@nestjs/common';
import {
  DEVICE_REPOSITORY,
  type DeviceRepository,
} from '../../domain/repositories/device.repository';
import { AuthorizationService } from '../../../authorization/application/services/authorization.service';
import { Device } from '../../domain/entities/device.entity';
import { PermissionCode } from '../../../../shared/constants/permission-codes';
import { ForbiddenError } from '../../../../shared/application/errors/forbidden.error';
import { DeviceNotFoundError } from '../errors/device-not-found.error';

@Injectable()
export class GetDeviceUseCase {
  constructor(
    @Inject(DEVICE_REPOSITORY)
    private readonly deviceRepository: DeviceRepository,

    private readonly authorizationService: AuthorizationService,
  ) {}

  async execute(input: {
    currentUserId: string;
    deviceId: string;
  }): Promise<Device> {
    const device = await this.deviceRepository.findById(input.deviceId);

    if (!device) {
      throw new DeviceNotFoundError();
    }

    if (device.getUserId() === input.currentUserId) {
      return device;
    }

    const allowed = await this.authorizationService.hasPermission(
      input.currentUserId,
      PermissionCode.DEVICES_READ,
    );

    if (!allowed) {
      throw new ForbiddenError();
    }

    return device;
  }
}
