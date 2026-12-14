import { AppError } from '../../../../shared/application/errors/app-error';

export class InvalidPasswordResetTokenError extends AppError {
  constructor() {
    super(
      'Password reset token is invalid or expired',
      'INVALID_PASSWORD_RESET_TOKEN',
    );
  }
}
