import { AppError } from '../../../../shared/application/errors/app-error';

export class InvalidCurrentPasswordError extends AppError {
  constructor() {
    super('Current password is invalid', 'INVALID_CURRENT_PASSWORD');
  }
}
