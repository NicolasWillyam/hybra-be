import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Put,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { PermissionGuard } from '../guards/permission.guard';
import { RequirePermission } from '../decorators/require-permission.decorator';

import { GetRolePermissionsUseCase } from '../../application/use-cases/get-role-permissions.use-case';
import { UpdateRolePermissionsUseCase } from '../../application/use-cases/update-role-permissions.use-case';

import { UpdateRolePermissionsDto } from './dtos/update-role-permissions.dto';
import { RolePermissionResponseDto } from './dtos/role-permission-response.dto';
import { JwtAuthGuard } from '../../../auth/presentation/http/guards/jwt-auth-guard';
import { PermissionCode } from '../../../../shared/constants/permission-codes';
import { type AuthenticatedUser } from '../../../auth/application/models/authenticated-user';
import { CurrentUser } from '../../../auth/presentation/http/decorators/current-user.decorator';

@Controller('roles/:roleId/permissions')
@UseGuards(JwtAuthGuard, PermissionGuard)
@ApiTags('Role Permissions')
@ApiBearerAuth()
export class RolePermissionController {
  constructor(
    private readonly getRolePermissionsUseCase: GetRolePermissionsUseCase,

    private readonly updateRolePermissionsUseCase: UpdateRolePermissionsUseCase,
  ) {}

  @Get()
  @RequirePermission(PermissionCode.ROLES_READ)
  async findAll(
    @Param('roleId') roleId: string,
  ): Promise<RolePermissionResponseDto> {
    const result = await this.getRolePermissionsUseCase.execute({
      roleId,
    });

    return RolePermissionResponseDto.fromDomain(result.permissions);
  }

  @Put()
  @RequirePermission(PermissionCode.ROLES_UPDATE)
  @HttpCode(HttpStatus.NO_CONTENT)
  async update(
    @Param('roleId') roleId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateRolePermissionsDto,
  ): Promise<void> {
    await this.updateRolePermissionsUseCase.execute({
      actorUserId: user.userId,
      roleId,
      permissionIds: dto.permissionIds,
    });
  }
}
