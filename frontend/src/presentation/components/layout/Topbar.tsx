"use client";

import { useAuth } from "@/presentation/hooks/useAuth";
import { Button } from "../ui/button";

export function Topbar() {
  const { user, logout } = useAuth();

  return (
    <header className="flex h-14 items-center justify-between border-b border-slate-200 bg-white px-6">
      <div className="text-sm font-medium text-slate-600">
        Hệ thống quản lý dự án & công việc
      </div>
      <div className="flex items-center gap-3">
        {user ? (
          <>
            <span className="text-sm text-slate-700">{user.fullName}</span>
            <Button variant="ghost" onClick={logout}>
              Đăng xuất
            </Button>
          </>
        ) : (
          <span className="text-xs text-slate-400">Guest / Demo Mode</span>
        )}
      </div>
    </header>
  );
}
