import { AppError } from '../../../../shared/application/errors/app-error';

export class DeviceNotFoundError extends AppError {
  constructor() {
    super('Device not found', 'DEVICE_NOT_FOUND');
  }
}
