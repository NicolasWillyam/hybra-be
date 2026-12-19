"use client";

import { useEffect, useState } from "react";
import { Permission, Role } from "@/domain/entities/role-permission.entity";
import { container } from "@/infrastructure/config/container";

export default function AccessControlSettingsPage() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);

  useEffect(() => {
    container.repositories.rbac.getRoles().then(setRoles).catch(() => {});
    container.repositories.rbac.getPermissions().then(setPermissions).catch(() => {});
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-bold">Phân quyền (Roles & Permissions)</h1>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-lg border bg-white p-4">
          <h2 className="mb-2 font-semibold">Roles ({roles.length})</h2>
          <ul className="space-y-1 text-sm text-slate-600">
            {roles.map((r) => (
              <li key={r.id}>{r.name}</li>
            ))}
          </ul>
        </div>
        <div className="rounded-lg border bg-white p-4">
          <h2 className="mb-2 font-semibold">Permissions ({permissions.length})</h2>
          <ul className="space-y-1 text-sm text-slate-600">
            {permissions.map((p) => (
              <li key={p.id}>{p.code}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
