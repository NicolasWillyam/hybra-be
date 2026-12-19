"use client";

import { useEffect, useState } from "react";
import { AuditLog } from "@/domain/entities/audit-log.entity";
import { container } from "@/infrastructure/config/container";

export default function AuditLogsSettingsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);

  useEffect(() => {
    container.repositories.auditLog
      .getAuditLogs({ page: 1, limit: 20 })
      .then((res) => setLogs(res.items))
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-bold">Nhật ký hệ thống (Audit Logs)</h1>
      <div className="rounded-lg border bg-white p-4 text-sm">
        {logs.length === 0 ? (
          <p className="text-slate-500">Chưa có bản ghi audit log.</p>
        ) : (
          <ul className="divide-y">
            {logs.map((log) => (
              <li key={log.id} className="py-2">
                <strong>{log.action}</strong> — {log.resource} ({log.createdAt})
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
