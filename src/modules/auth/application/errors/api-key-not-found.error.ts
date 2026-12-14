import { AppError } from '../../../../shared/application/errors/app-error';

export class ApiKeyNotFoundError extends AppError {
  constructor() {
    super('API key not found.', 'API_KEY_NOT_FOUND');
  }
}
