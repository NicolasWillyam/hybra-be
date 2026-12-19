"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ChevronDown,
  FolderKanban,
  KeyRound,
  LogOut,
  ShieldCheck,
  User as UserIcon,
} from "lucide-react";
import { useAuth } from "@/presentation/hooks/useAuth";
import { APP_ROUTES } from "@/shared/constants/routes";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

function getInitials(displayName: string, email?: string): string {
  const source = displayName.trim() || email?.split("@")[0] || "U";
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function UserAccountMenu() {
  const { user: authUser, logout } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);


  const displayName = useMemo(() => {
    return (
      authUser?.fullName ||
      authUser?.email.split("@")[0] ||
      "Member"
    );
  }, [authUser]);

  const email = authUser?.email ?? "";
  const avatarSrc = authUser?.avatarUrl;
  const initials = useMemo(
    () => getInitials(displayName, email),
    [displayName, email],
  );

  const primaryRole = useMemo(() => authUser?.roles[0] ?? null, [authUser]);

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await logout();
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <button
          type="button"
          aria-label="Open account menu"
          className="inline-flex h-9 items-center gap-2 rounded-full border border-slate-200 bg-white pr-2.5 pl-1 text-left transition-colors hover:border-slate-300 hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-[#2684FF]/30 focus-visible:outline-none"
          />
        }
      >
          <div className="relative">
            <Avatar className="h-7 w-7">
              {avatarSrc ? (
                <AvatarImage src={avatarSrc} alt={displayName} />
              ) : null}
              <AvatarFallback className="bg-[#0052CC] text-[11px] font-semibold text-white">
                {initials}
              </AvatarFallback>
            </Avatar>
            <span
              title="Online"
              className="absolute right-0 bottom-0 h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-white"
            />
          </div>

          <span className="hidden max-w-[130px] truncate text-xs font-medium text-slate-700 md:inline">
            {displayName}
          </span>
          <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className="w-72 rounded-[6px] border-slate-200 p-1.5 shadow-lg"
      >
        <DropdownMenuLabel className="px-2 py-1.5 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
          Account
        </DropdownMenuLabel>

        <div className="mb-1.5 flex items-center gap-3 rounded-[4px] bg-slate-50/90 px-2.5 py-2">
          <Avatar className="h-10 w-10 shrink-0">
            {avatarSrc ? (
              <AvatarImage src={avatarSrc} alt={displayName} />
            ) : null}
            <AvatarFallback className="bg-[#172B4D] text-xs font-semibold text-white">
              {initials}
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <p className="truncate text-[13px] font-semibold text-slate-900">
                {displayName}
              </p>
              {primaryRole ? (
                <Badge
                  variant="secondary"
                  className="rounded-[3px] bg-[#E9F2FF] px-1.5 py-0 text-[10px] font-semibold text-[#0052CC]"
                >
                  {primaryRole}
                </Badge>
              ) : null}
            </div>
            {email ? (
              <p className="truncate text-xs text-slate-500">{email}</p>
            ) : null}
          </div>
        </div>

        <DropdownMenuSeparator />

        <DropdownMenuGroup>
          <DropdownMenuLabel className="px-2 py-1 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            Personal settings
          </DropdownMenuLabel>

          <DropdownMenuItem
            render={<Link
              href={APP_ROUTES.SETTINGS_PROFILE}
              className="flex items-center gap-2.5 rounded-[4px] py-2 text-[13px] text-slate-700"
            />}
          >
            <UserIcon className="h-4 w-4 text-slate-500" />
            <span>Profile &amp; visibility</span>
          </DropdownMenuItem>

          <DropdownMenuItem
            render={<Link
              href={APP_ROUTES.SETTINGS_SECURITY}
              className="flex items-center gap-2.5 rounded-[4px] py-2 text-[13px] text-slate-700"
            />}
          >
            <KeyRound className="h-4 w-4 text-slate-500" />
            <span>Security, sessions &amp; devices</span>
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuGroup>
          <DropdownMenuLabel className="px-2 py-1 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            Workspace &amp; admin
          </DropdownMenuLabel>

          <DropdownMenuItem
            render={<Link
              href={APP_ROUTES.PROJECTS}
              className="flex items-center gap-2.5 rounded-[4px] py-2 text-[13px] text-slate-700"
            />}
          >
            <FolderKanban className="h-4 w-4 text-slate-500" />
            <span>All projects</span>
          </DropdownMenuItem>

          <DropdownMenuItem
            render={<Link
              href={APP_ROUTES.SETTINGS_ACCESS_CONTROL}
              className="flex items-center gap-2.5 rounded-[4px] py-2 text-[13px] text-slate-700"
            />}
          >
            <ShieldCheck className="h-4 w-4 text-slate-500" />
            <span>Access control (Roles &amp; API keys)</span>
          </DropdownMenuItem>

          <DropdownMenuItem
            render={<Link
              href={APP_ROUTES.SETTINGS_AUDIT_LOGS}
              className="flex items-center gap-2.5 rounded-[4px] py-2 text-[13px] text-slate-700"
            />}
          >
            <Activity className="h-4 w-4 text-slate-500" />
            <span>Audit logs</span>
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          onClick={handleLogout}
          disabled={isLoggingOut}
          className="cursor-pointer rounded-[4px] py-2 text-[13px] font-medium text-red-600 focus:bg-red-50 focus:text-red-700"
        >
          <LogOut className="mr-2.5 h-4 w-4" />
          <span>{isLoggingOut ? "Logging out..." : "Log out"}</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
