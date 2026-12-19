import { Inject, Injectable } from '@nestjs/common';
import {
  DEVICE_REPOSITORY,
  type DeviceRepository,
} from '../../domain/repositories/device.repository';
import { AuthorizationService } from '../../../authorization/application/services/authorization.service';
import { PermissionCode } from '../../../../shared/constants/permission-codes';
import { ForbiddenError } from '../../../../shared/application/errors/forbidden.error';

@Injectable()
export class ListDevicesUseCase {
  constructor(
    @Inject(DEVICE_REPOSITORY)
    private readonly deviceRepository: DeviceRepository,

    private readonly authorizationService: AuthorizationService,
  ) {}

  async execute(input: {
    currentUserId: string;
    targetUserId?: string;
    page: number;
    limit: number;
  }) {
    const targetUserId = input.targetUserId ?? input.currentUserId;

    if (targetUserId !== input.currentUserId) {
      const allowed = await this.authorizationService.hasPermission(
        input.currentUserId,
        PermissionCode.DEVICES_READ,
      );

      if (!allowed) {
        throw new ForbiddenError();
      }
    }

    return this.deviceRepository.findManyByUserId({
      userId: targetUserId,
      offset: (input.page - 1) * input.limit,
      limit: input.limit,
    });
  }
}
