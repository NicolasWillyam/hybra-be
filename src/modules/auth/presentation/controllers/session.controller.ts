import {
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { ListSessionsUseCase } from '../../application/use-cases/list-sessions.use-case';
import { GetSessionUseCase } from '../../application/use-cases/get-session.use-case';
import { RevokeSessionUseCase } from '../../application/use-cases/revoke-session.use-case';
import { RevokeOtherSessionsUseCase } from '../../application/use-cases/revoke-other-sessions.use-case';
import { type AuthenticatedUser } from '../../application/models/authenticated-user';
import { ListSessionsDto } from '../dto/list-sessions.dto';
import { SessionListResponseDto } from '../dto/session-list-response.dto';
import { SessionResponseDto } from '../dto/session-response.dto';
import { CurrentUser } from '../http/decorators/current-user.decorator';
import { JwtAuthGuard } from '../http/guards/jwt-auth-guard';

@Controller('sessions')
@UseGuards(JwtAuthGuard)
@ApiTags('Sessions')
@ApiBearerAuth()
export class SessionController {
  constructor(
    private readonly listSessionsUseCase: ListSessionsUseCase,
    private readonly getSessionUseCase: GetSessionUseCase,
    private readonly revokeSessionUseCase: RevokeSessionUseCase,
    private readonly revokeOtherSessionsUseCase: RevokeOtherSessionsUseCase,
  ) {}

  @Get()
  async findAll(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: ListSessionsDto,
  ): Promise<SessionListResponseDto> {
    const result = await this.listSessionsUseCase.execute({
      currentUserId: user.userId,
      currentSessionId: user.sessionId,
      targetUserId: query.userId,
      page: query.page,
      limit: query.limit,
    });

    return SessionListResponseDto.fromResult(
      result,
      query.page,
      query.limit,
      user.sessionId,
    );
  }

  @Get(':id')
  async findOne(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<SessionResponseDto> {
    const session = await this.getSessionUseCase.execute({
      currentUserId: user.userId,
      sessionId: id,
    });

    return SessionResponseDto.fromDomain(session, user.sessionId);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async revoke(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<void> {
    await this.revokeSessionUseCase.execute({
      currentUserId: user.userId,
      sessionId: id,
    });
  }

  @Delete()
  async revokeOthers(
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<{ revokedCount: number }> {
    return this.revokeOtherSessionsUseCase.execute({
      currentUserId: user.userId,
      currentSessionId: user.sessionId,
    });
  }
}
