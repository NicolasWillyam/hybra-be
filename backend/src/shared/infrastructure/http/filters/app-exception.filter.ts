import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';

import { Response } from 'express';

import { ConflictError } from '../../../application/errors/conflict.error';
import { TokenReuseDetectedError } from '../../../application/errors/token-reuse-detected.error';
import { InvalidRefreshTokenError } from '../../../application/errors/invalid-refresh-token.error';
import { InvalidCredentialsError } from '../../../application/errors/invalid-credentials.error';
import { ForbiddenError } from '../../../application/errors/forbidden.error';
import { UserNotFoundError } from '../../../../modules/user/application/errors/user-not-found.error';
import { UserProfileNotFoundError } from '../../../../modules/user/application/errors/user-profile-not-found.error';
import { TooManyLoginAttemptsError } from '../../../../modules/auth/application/errors/too-many-login-attempts.error';
import { ApiKeyNotFoundError } from '../../../../modules/auth/application/errors/api-key-not-found.error';
import { InvalidApiKeyError } from '../../../../modules/auth/application/errors/invalid-api-key.error';
import { TooManyApiKeyRequestsError } from '../../../../modules/auth/application/errors/too-many-api-key-requests.error';

@Catch()
export class AppExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(AppExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const context = host.switchToHttp();
    const response = context.getResponse<Response>();

    if (exception instanceof TooManyLoginAttemptsError) {
      response.status(HttpStatus.TOO_MANY_REQUESTS).json({
        statusCode: HttpStatus.TOO_MANY_REQUESTS,
        code: exception.code,
        message: exception.message,
        timestamp: new Date().toISOString(),
      });

      return;
    }

    if (exception instanceof ApiKeyNotFoundError) {
      response.status(HttpStatus.NOT_FOUND).json({
        statusCode: HttpStatus.NOT_FOUND,
        code: exception.code,
        message: exception.message,
        timestamp: new Date().toISOString(),
      });

      return;
    }

    if (exception instanceof UserProfileNotFoundError) {
      response.status(HttpStatus.NOT_FOUND).json({
        statusCode: HttpStatus.NOT_FOUND,
        code: exception.code,
        message: exception.message,
        timestamp: new Date().toISOString(),
      });

      return;
    }

    if (exception instanceof TooManyApiKeyRequestsError) {
      response.status(HttpStatus.TOO_MANY_REQUESTS).json({
        statusCode: HttpStatus.TOO_MANY_REQUESTS,
        code: exception.code,
        message: exception.message,
        timestamp: new Date().toISOString(),
      });

      return;
    }

    if (exception instanceof InvalidApiKeyError) {
      response.status(HttpStatus.UNAUTHORIZED).json({
        statusCode: HttpStatus.UNAUTHORIZED,
        code: exception.code,
        message: exception.message,
        timestamp: new Date().toISOString(),
      });

      return;
    }

    if (exception instanceof ConflictError) {
      response.status(HttpStatus.CONFLICT).json({
        statusCode: HttpStatus.CONFLICT,
        code: exception.code,
        message: exception.message,
        timestamp: new Date().toISOString(),
      });

      return;
    }

    if (exception instanceof InvalidRefreshTokenError) {
      response.status(HttpStatus.UNAUTHORIZED).json({
        statusCode: HttpStatus.UNAUTHORIZED,
        code: exception.code,
        message: exception.message,
        timestamp: new Date().toISOString(),
      });
      return;
    }

    if (exception instanceof TokenReuseDetectedError) {
      response.status(HttpStatus.UNAUTHORIZED).json({
        statusCode: HttpStatus.UNAUTHORIZED,
        code: exception.code,
        message: 'Session is no longer valid',
        timestamp: new Date().toISOString(),
      });
      return;
    }

    if (exception instanceof InvalidCredentialsError) {
      response.status(HttpStatus.UNAUTHORIZED).json({
        statusCode: HttpStatus.UNAUTHORIZED,
        code: exception.code,
        message: exception.message,
        timestamp: new Date().toISOString(),
      });

      return;
    }

    if (exception instanceof ForbiddenError) {
      response.status(HttpStatus.FORBIDDEN).json({
        statusCode: HttpStatus.FORBIDDEN,
        code: exception.code,
        message: exception.message,
        timestamp: new Date().toISOString(),
      });

      return;
    }

    if (exception instanceof HttpException) {
      const status = exception.getStatus();

      response.status(status).json({
        statusCode: status,
        code:
          status === HttpStatus.UNAUTHORIZED ? 'UNAUTHORIZED' : 'HTTP_ERROR',
        message: exception.message,
        timestamp: new Date().toISOString(),
      });

      return;
    }

    if (exception instanceof Error) {
      this.logger.error(exception.message, exception.stack);
      response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Internal server error',
        timestamp: new Date().toISOString(),
      });

      return;
    }

    response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      code: 'INTERNAL_SERVER_ERROR',
      message: 'Internal server error',
      timestamp: new Date().toISOString(),
    });
  }
}
