import { AppError } from '../../../../shared/application/errors/app-error';

export class TooManyLoginAttemptsError extends AppError {
  constructor() {
    super(
      'Too many login attempts. Please try again later.',
      'TOO_MANY_LOGIN_ATTEMPTS',
    );
  }
}
