import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../auth/presentation/http/guards/jwt-auth-guard';
import { PermissionGuard } from '../../../authorization/presentation/guards/permission.guard';
import { ListAuditLogsUseCase } from '../../use-cases/list-audit-logs.use-case';
import { RequirePermission } from '../../../authorization/presentation/decorators/require-permission.decorator';
import { PermissionCode } from '../../../../shared/constants/permission-codes';
import { ListAuditLogsDto } from './dto/list-audit-logs.dto';
import { AuditLogListResponseDto } from './dto/audit-log-list-response.dto';

@Controller('audit-logs')
@UseGuards(JwtAuthGuard, PermissionGuard)
@ApiTags('Audit Logs')
@ApiBearerAuth()
export class AuditLogController {
  constructor(private readonly listAuditLogsUseCase: ListAuditLogsUseCase) {}

  @Get()
  @RequirePermission(PermissionCode.AUDIT_LOGS_READ)
  async findAll(
    @Query() query: ListAuditLogsDto,
  ): Promise<AuditLogListResponseDto> {
    const result = await this.listAuditLogsUseCase.execute({
      page: query.page,
      limit: query.limit,
      actorUserId: query.actorUserId,
      action: query.action,
      resourceType: query.resourceType,
      resourceId: query.resourceId,
    });

    return AuditLogListResponseDto.fromResult(result, query.page, query.limit);
  }
}
