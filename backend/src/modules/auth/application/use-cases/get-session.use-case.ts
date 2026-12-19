import { Inject, Injectable } from '@nestjs/common';
import {
  SESSION_REPOSITORY,
  type SessionRepository,
} from '../../domain/repositories/session.repository';
import { AuthorizationService } from '../../../authorization/application/services/authorization.service';
import { Session } from '../../domain/entities/session.entity';
import { PermissionCode } from '../../../../shared/constants/permission-codes';
import { ForbiddenError } from '../../../../shared/application/errors/forbidden.error';
import { SessionNotFoundError } from '../errors/session-not-found.error';

@Injectable()
export class GetSessionUseCase {
  constructor(
    @Inject(SESSION_REPOSITORY)
    private readonly sessionRepository: SessionRepository,

    private readonly authorizationService: AuthorizationService,
  ) {}

  async execute(input: {
    currentUserId: string;
    sessionId: string;
  }): Promise<Session> {
    const session = await this.sessionRepository.findById(input.sessionId);

    if (!session) {
      throw new SessionNotFoundError();
    }

    if (session.getUserId() === input.currentUserId) {
      return session;
    }

    const allowed = await this.authorizationService.hasPermission(
      input.currentUserId,
      PermissionCode.SESSIONS_READ,
    );

    if (!allowed) {
      throw new ForbiddenError();
    }

    return session;
  }
}
