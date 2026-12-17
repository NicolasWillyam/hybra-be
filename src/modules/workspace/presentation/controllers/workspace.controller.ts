import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../auth/presentation/http/guards/jwt-auth-guard';
import { CreateWorkspaceUseCase } from '../../application/use-cases/create-workspace.use-case';
import { ListMyWorkspacesUseCase } from '../../application/use-cases/list-my-workspaces.use-case';
import { GetWorkspaceByIdUseCase } from '../../application/use-cases/get-workspace-by-id.use-case';
import { UpdateWorkspaceUseCase } from '../../application/use-cases/update-workspace.use-case';
import { ArchiveWorkspaceUseCase } from '../../application/use-cases/archive-workspace.use-case';
import { CurrentUser } from '../../../auth/presentation/http/decorators/current-user.decorator';
import { CreateWorkspaceDto } from '../dto/create-workspace.dto';
import { type AuthenticatedUser } from '../../../auth/application/types/authenticated-user';
import { UpdateWorkspaceDto } from '../dto/update-workspace.dto';

@Controller('workspaces')
@UseGuards(JwtAuthGuard)
@ApiTags('Workspaces')
@ApiBearerAuth()
export class WorkspaceController {
  constructor(
    private readonly createWorkspace: CreateWorkspaceUseCase,
    private readonly listMyWorkspaces: ListMyWorkspacesUseCase,
    private readonly getWorkspaceById: GetWorkspaceByIdUseCase,
    private readonly updateWorkspace: UpdateWorkspaceUseCase,
    private readonly archiveWorkspace: ArchiveWorkspaceUseCase,
  ) {}

  @Post()
  create(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateWorkspaceDto,
  ) {
    return this.createWorkspace.execute({
      userId: user.userId,
      name: dto.name,
    });
  }

  @Get()
  list(
    @CurrentUser() user: AuthenticatedUser,
    @Query('offset') offset = '0',
    @Query('limit') limit = '20',
  ) {
    return this.listMyWorkspaces.execute({
      userId: user.userId,
      offset: Math.max(0, Number(offset) || 0),
      limit: Math.min(100, Math.max(1, Number(limit) || 20)),
    });
  }

  @Get(':id')
  getById(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') workspaceId: string,
  ) {
    return this.getWorkspaceById.execute({
      workspaceId,
      userId: user.userId,
    });
  }

  @Patch(':id')
  update(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') workspaceId: string,
    @Body() dto: UpdateWorkspaceDto,
  ) {
    return this.updateWorkspace.execute({
      workspaceId,
      userId: user.userId,
      name: dto.name,
    });
  }

  @Post(':id/archive')
  archive(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') workspaceId: string,
  ) {
    return this.archiveWorkspace.execute({
      workspaceId,
      userId: user.userId,
    });
  }
}
