import { Inject, Injectable } from '@nestjs/common';
import {
  SESSION_REPOSITORY,
  type SessionRepository,
} from '../../domain/repositories/session.repository';
import { AuthorizationService } from '../../../authorization/application/services/authorization.service';
import { PermissionCode } from '../../../../shared/constants/permission-codes';
import { ForbiddenError } from '../../../../shared/application/errors/forbidden.error';

@Injectable()
export class ListSessionsUseCase {
  constructor(
    @Inject(SESSION_REPOSITORY)
    private readonly sessionRepository: SessionRepository,

    private readonly authorizationService: AuthorizationService,
  ) {}

  async execute(input: {
    currentUserId: string;
    currentSessionId: string;
    targetUserId?: string;
    page: number;
    limit: number;
  }) {
    const targetUserId = input.targetUserId ?? input.currentUserId;

    if (targetUserId !== input.currentUserId) {
      const allowed = await this.authorizationService.hasPermission(
        input.currentUserId,
        PermissionCode.SESSIONS_READ,
      );

      if (!allowed) {
        throw new ForbiddenError();
      }
    }

    const result = await this.sessionRepository.findManyByUserId({
      userId: targetUserId,
      offset: (input.page - 1) * input.limit,
      limit: input.limit,
    });

    return {
      ...result,
      page: input.page,
      limit: input.limit,
    };
  }
}
