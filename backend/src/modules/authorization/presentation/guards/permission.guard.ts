import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';

import { Reflector } from '@nestjs/core';

import { AuthorizationService } from '../../application/services/authorization.service';

import { REQUIRED_PERMISSION_KEY } from '../decorators/require-permission.decorator';
import { AuthenticatedRequest } from '../../../auth/presentation/http/guards/jwt-auth-guard';
import { AuthenticatedUser } from '../../../auth/application/types/authenticated-user';

@Injectable()
export class PermissionGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,

    private readonly authorizationService: AuthorizationService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredPermission = this.reflector.getAllAndOverride<string>(
      REQUIRED_PERMISSION_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredPermission) {
      return true;
    }

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();

    const user = request.user as AuthenticatedUser;

    if (!user) {
      throw new ForbiddenException('User is not authenticated');
    }

    const hasPermission = await this.authorizationService.hasPermission(
      user.userId,
      requiredPermission,
    );

    if (!hasPermission) {
      throw new ForbiddenException('You do not have the required permission.');
    }

    if (user.authenticationType === 'api_key') {
      const hasScope = user.apiKeyScopes?.includes(requiredPermission) ?? false;

      if (!hasScope) {
        throw new ForbiddenException(
          'The API key does not have the required scope.',
        );
      }
    }
    return true;
  }
}
