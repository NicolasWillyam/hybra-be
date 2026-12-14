import { AppError } from '../../../../shared/application/errors/app-error';

export class TooManyApiKeyRequestsError extends AppError {
  constructor() {
    super('Too many requests for this API key.', 'TOO_MANY_API_KEY_REQUESTS');
  }
}
