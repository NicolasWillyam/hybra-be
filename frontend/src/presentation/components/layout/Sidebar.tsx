"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { APP_ROUTES } from "@/shared/constants/routes";

const NAV_ITEMS = [
  { href: APP_ROUTES.HOME, label: "Tổng quan" },
  { href: APP_ROUTES.PROJECTS, label: "Dự án" },
  { href: APP_ROUTES.SETTINGS_PROFILE, label: "Hồ sơ cá nhân" },
  { href: APP_ROUTES.SETTINGS_SECURITY, label: "Bảo mật & Phiên" },
  { href: APP_ROUTES.SETTINGS_ACCESS_CONTROL, label: "Phân quyền (RBAC)" },
  { href: APP_ROUTES.SETTINGS_AUDIT_LOGS, label: "Audit Logs" },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-60 shrink-0 border-r border-slate-200 bg-slate-50 p-4">
      <div className="mb-6 px-2 text-lg font-bold tracking-tight text-blue-600">H-Pro Workspace</div>
      <nav className="space-y-1">
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`block rounded-md px-3 py-2 text-sm font-medium ${
                active ? "bg-blue-50 text-blue-700" : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
