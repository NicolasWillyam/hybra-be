import { AppError } from '../../../../shared/application/errors/app-error';

export class InvalidEmailVerificationTokenError extends AppError {
  constructor() {
    super(
      'Email verification token is invalid or expired',
      'INVALID_EMAIL_VERIFICATION_TOKEN',
    );
  }
}
