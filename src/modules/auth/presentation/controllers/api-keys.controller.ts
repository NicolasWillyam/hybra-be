import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { type Request } from 'express';

import { CreateApiKeyUseCase } from '../../application/use-cases/create-api-key.use-case';
import { ListApiKeysUseCase } from '../../application/use-cases/list-api-keys.use-case';
import { GetApiKeyUseCase } from '../../application/use-cases/get-api-key.use-case';
import { RevokeApiKeyUseCase } from '../../application/use-cases/revoke-api-key.use-case';

import { JwtAuthGuard } from '../../../auth/presentation/http/guards/jwt-auth-guard';
import { CurrentUser } from '../../../auth/presentation/http/decorators/current-user.decorator';
import { type AuthenticatedUser } from '../../../auth/application/types/authenticated-user';
import { CreateApiKeyDto } from '../dto/create-api-key.dto';
import { ListApiKeysQueryDto } from '../dto/list-api-keys-query.dto';

@Controller('api-keys')
@UseGuards(JwtAuthGuard)
@ApiTags('API Keys')
@ApiBearerAuth()
export class ApiKeysController {
  constructor(
    private readonly createApiKeyUseCase: CreateApiKeyUseCase,
    private readonly listApiKeysUseCase: ListApiKeysUseCase,
    private readonly getApiKeyUseCase: GetApiKeyUseCase,
    private readonly revokeApiKeyUseCase: RevokeApiKeyUseCase,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateApiKeyDto,
    @Req() request: Request,
  ) {
    return this.createApiKeyUseCase.execute({
      userId: user.userId,
      name: dto.name,
      scopes: dto.scopes,
      expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : null,
      ipAddress: request.ip,
      userAgent: request.get('user-agent'),
    });
  }

  @Get()
  async list(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: ListApiKeysQueryDto,
  ) {
    return this.listApiKeysUseCase.execute({
      userId: user.userId,
      offset: query.page,
      limit: query.limit,
    });
  }

  @Get(':id')
  async get(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.getApiKeyUseCase.execute({
      userId: user.userId,
      apiKeyId: id,
    });
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async revoke(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Req() request: Request,
  ): Promise<void> {
    await this.revokeApiKeyUseCase.execute({
      userId: user.userId,
      apiKeyId: id,
      ipAddress: request.ip,
      userAgent: request.get('user-agent'),
    });
  }
}
