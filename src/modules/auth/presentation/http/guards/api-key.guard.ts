import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Request } from 'express';
import { ApiKeyAuthenticationService } from '../../../application/services/api-key-authentication.service';
import { AuthenticatedUser } from '../../../application/types/authenticated-user';
import { InvalidApiKeyError } from '../../../application/errors/invalid-api-key.error';
import { ApiKeyUsageService } from '../../../application/services/api-key-usage.service';

@Injectable()
export class ApiKeyGuard implements CanActivate {
  constructor(
    private readonly authenticationService: ApiKeyAuthenticationService,
    private readonly apiKeyUsageService: ApiKeyUsageService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context
      .switchToHttp()
      .getRequest<Request & { user?: AuthenticatedUser }>();

    const rawApiKey = request.header('X-API-Key');

    if (!rawApiKey?.trim()) {
      throw new InvalidApiKeyError();
    }

    const result = await this.authenticationService.authenticate(
      rawApiKey.trim(),
    );

    if (!result) {
      throw new InvalidApiKeyError();
    }

    await this.apiKeyUsageService.markUsed(result.apiKeyId);

    request.user = {
      userId: result.userId,
      authenticationType: 'api_key',
      apiKeyId: result.apiKeyId,
      apiKeyScopes: result.scopes,
    };

    return true;
  }
}
