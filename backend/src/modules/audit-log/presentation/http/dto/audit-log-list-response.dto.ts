import { AuditLog } from '../../../domain/entities/audit-log';
import { AuditLogResponseDto } from './audit-log-response.dto';

export class AuditLogListResponseDto {
  items: AuditLogResponseDto[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;

  static fromResult(
    result: {
      items: AuditLog[];
      total: number;
    },
    page: number,
    limit: number,
  ): AuditLogListResponseDto {
    const response = new AuditLogListResponseDto();

    response.items = result.items.map(AuditLogResponseDto.fromDomain);
    response.page = page;
    response.limit = limit;
    response.total = result.total;
    response.totalPages = Math.ceil(result.total / limit);

    return response;
  }
}
