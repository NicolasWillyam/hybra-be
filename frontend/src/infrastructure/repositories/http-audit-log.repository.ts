import { AuditLog } from "@/domain/entities/audit-log.entity";
import { AuditLogRepository } from "@/domain/repositories/audit-log.repository";
import { PaginatedResult, PaginationParams } from "@/shared/types/pagination.types";
import { HttpClient } from "../http/http-client";

export class HttpAuditLogRepository implements AuditLogRepository {
  constructor(private readonly http: HttpClient) {}

  async getAuditLogs(params?: PaginationParams): Promise<PaginatedResult<AuditLog>> {
    const res = await this.http.get<AuditLog[] | PaginatedResult<AuditLog>>("/audit-logs", {
      params: { ...params },
    });

    if (Array.isArray(res)) {
      return {
        items: res,
        total: res.length,
        page: params?.page ?? 1,
        limit: params?.limit ?? res.length,
      };
    }

    return res;
  }
}
