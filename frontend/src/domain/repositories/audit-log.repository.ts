import { PaginatedResult, PaginationParams } from "@/shared/types/pagination.types";
import { AuditLog } from "../entities/audit-log.entity";

export interface AuditLogRepository {
  getAuditLogs(params?: PaginationParams): Promise<PaginatedResult<AuditLog>>;
}
