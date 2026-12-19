import { AppError } from '../../../../shared/application/errors/app-error';

export class SessionNotFoundError extends AppError {
  constructor() {
    super('Session not found', 'SESSION_NOT_FOUND');
  }
}
