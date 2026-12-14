import { AppError } from '../../../../shared/application/errors/app-error';

export class InvalidApiKeyError extends AppError {
  constructor() {
    super('Invalid API key.', 'INVALID_API_KEY');
  }
}
