"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  Bell,
  Building2,
  ChevronDown,
  HelpCircle,
  KeyRound,
  LayoutGrid,
  LogOut,
  MessageSquarePlus,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  User as UserIcon,
  X,
} from "lucide-react";
import { useAuth } from "@/presentation/hooks/useAuth";
import { PageSpinner } from "@/presentation/components/ui/PageSpinner";
import { WorkspaceSwitcher } from "@/presentation/components/workspace/WorkspaceSwitcher";
import { WorkspaceProvider, useWorkspaceContext } from "@/presentation/providers/WorkspaceProvider";
import { APP_ROUTES } from "@/shared/constants/routes";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

const WORKS_PATH = APP_ROUTES.WORKS ?? "/works";

const NAV_ITEMS = [
  { label: "Your work", href: WORKS_PATH },
  { label: "Workspaces", href: APP_ROUTES.WORKSPACES },
  { label: "All projects", href: APP_ROUTES.PROJECTS },
] as const;

function getInitials(name: string, email?: string): string {
  const source = name.trim() || email?.split("@")[0] || "U";
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) return <PageSpinner fullScreen label="Restoring your session..." />;
  if (!isAuthenticated) return null;

  return (
    <WorkspaceProvider>
      <DashboardShell>{children}</DashboardShell>
    </WorkspaceProvider>
  );
}

function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const searchInputRef = useRef<HTMLInputElement>(null);

  const { user: authUser, logout } = useAuth();
  const { workspaces, activeWorkspace } = useWorkspaceContext();

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [feedbackSent, setFeedbackSent] = useState(false);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const isTyping =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable;

      if (event.key === "/" && !isTyping) {
        event.preventDefault();
        searchInputRef.current?.focus();
      } else if (
        event.key === "Escape" &&
        document.activeElement === searchInputRef.current
      ) {
        setSearchQuery("");
        searchInputRef.current?.blur();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const displayName = authUser?.fullName || authUser?.email.split("@")[0] || "Member";
  const email = authUser?.email ?? "";
  const avatarSrc = authUser?.avatarUrl;
  const initials = useMemo(
    () => getInitials(displayName, email),
    [displayName, email],
  );

  const primaryRole = authUser?.roles[0] ?? null;

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await logout();
    } finally {
      setIsLoggingOut(false);
    }
  };

  const handleFeedbackClick = () => {
    setFeedbackSent(true);
    window.setTimeout(() => setFeedbackSent(false), 2500);
  };

  return (
    <TooltipProvider delay={150}>
      <div className="flex h-screen w-full flex-col overflow-hidden bg-white text-slate-900">
        <header className="sticky top-0 z-40 flex h-12 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-3 transition-colors">
          <div className="flex items-center gap-1.5">
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Switch apps and toggle sidebar"
                    className="h-8 w-8 rounded-md text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    onClick={() => setSidebarOpen((prev) => !prev)}
                  />
                }
              >
                <LayoutGrid className="h-4 w-4" />
              </TooltipTrigger>
              <TooltipContent>Switch apps &amp; toggle sidebar</TooltipContent>
            </Tooltip>

            <Link
              href={WORKS_PATH}
              className="flex items-center gap-2 rounded-md px-2 py-1 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100"
            >
              <span className="flex h-5 w-5 items-center justify-center rounded bg-[#2684FF] text-white shadow-xs">
                <Sparkles className="h-3.5 w-3.5" />
              </span>
              <span className="tracking-tight">Hybra</span>
            </Link>

            <WorkspaceSwitcher />

            <nav className="ml-2 hidden items-center gap-0.5 lg:flex">
              {NAV_ITEMS.map(({ label, href }) => {
                const isActive =
                  pathname === href || pathname?.startsWith(`${href}/`);

                return (
                  <DropdownMenu key={label}>
                    <div className="group/nav flex items-center">
                      <Link
                        href={href}
                        className={cn(
                          buttonVariants({ variant: "ghost", size: "sm" }),
                          "h-8 rounded-r-none px-2.5 text-[13px] font-medium transition-all duration-150 hover:bg-slate-100",
                          isActive
                            ? "font-semibold text-[#0052CC]"
                            : "text-slate-600 hover:text-slate-900",
                        )}
                      >
                        {label}
                      </Link>

                      <DropdownMenuTrigger
                        render={
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label={`${label} quick menu`}
                            className={cn(
                              "-ml-1 h-8 w-6 rounded-l-none px-0 text-slate-500 transition-all duration-150 hover:bg-slate-100 hover:text-slate-900 data-[state=open]:bg-blue-50 data-[state=open]:text-[#0052CC]",
                              isActive && "text-[#0052CC]",
                            )}
                          />
                        }
                      >
                        <ChevronDown className="h-3.5 w-3.5 opacity-75 transition-transform duration-150 group-data-[state=open]/nav:rotate-180" />
                      </DropdownMenuTrigger>
                    </div>

                    <DropdownMenuContent
                      align="start"
                      className="animate-in fade-in-0 zoom-in-95 w-56"
                    >
                      <DropdownMenuGroup>
                        <DropdownMenuLabel>{label}</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          render={<Link href={href}>Open {label}</Link>}
                        />
                        {label === "Workspaces"
                          ? workspaces
                              .filter((workspace) => workspace.status === "ACTIVE")
                              .slice(0, 5)
                              .map((workspace) => (
                                <DropdownMenuItem
                                  key={workspace.id}
                                  render={
                                    <Link href={APP_ROUTES.WORKSPACE_DETAIL(workspace.id)}>
                                      {workspace.name}
                                    </Link>
                                  }
                                />
                              ))
                          : null}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          render={
                            <Link href={label === "Workspaces" ? APP_ROUTES.WORKSPACES : href}>
                              {label === "Workspaces" ? "View all workspaces" : `Open ${label}`}
                            </Link>
                          }
                        />
                      </DropdownMenuGroup>
                    </DropdownMenuContent>
                  </DropdownMenu>
                );
              })}
            </nav>

            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    type="button"
                    size="sm"
                    className="ml-1.5 h-8 gap-1 rounded-[3px] bg-[#0052CC] px-3 text-[13px] font-semibold text-white shadow-xs transition-all duration-150 hover:bg-[#0747A6] active:scale-[0.98]"
                  />
                }
              >
                Create
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-52">
                <DropdownMenuGroup>
                  <DropdownMenuLabel>Create new</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    render={
                      <Link href={APP_ROUTES.WORKSPACE_CREATE}>New Personal Workspace</Link>
                    }
                  />
                  <DropdownMenuItem disabled>
                    Project creation needs workspace support in the API
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div className="flex items-center gap-2">

            <div className="relative hidden w-44 md:block lg:w-56">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <Input
                ref={searchInputRef}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search"
                className="h-8 rounded-[3px] border-slate-300 bg-white pr-7 pl-8 text-[13px] transition-all focus-visible:border-[#2684FF] focus-visible:ring-2 focus-visible:ring-[#2684FF]/20"
              />
              {searchQuery ? (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setSearchQuery("")}
                  className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : null}
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Notifications"
                    className="h-8 w-8 rounded-full text-slate-600 hover:bg-slate-100"
                  />
                }
              >
                <Bell className="h-4 w-4" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-72">
                <DropdownMenuGroup>
                  <DropdownMenuLabel>Notifications</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    render={
                      <Link href={APP_ROUTES.SETTINGS_AUDIT_LOGS}>
                        View recent workspace activity
                      </Link>
                    }
                  />
                  <DropdownMenuItem
                    render={
                      <Link href={WORKS_PATH}>Check assigned work items</Link>
                    }
                  />
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Help"
                    className="h-8 w-8 rounded-full text-slate-600 hover:bg-slate-100"
                  />
                }
              >
                <HelpCircle className="h-4 w-4" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuGroup>
                  <DropdownMenuLabel>Help &amp; shortcuts</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => searchInputRef.current?.focus()}
                  >
                    Press / to quick search
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    render={
                      <Link href={APP_ROUTES.SETTINGS_SECURITY}>
                        Security &amp; active sessions
                      </Link>
                    }
                  />
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>

            <Tooltip>
              <TooltipTrigger
                render={
                  <Link
                    href={APP_ROUTES.SETTINGS_PROFILE}
                    aria-label="Settings"
                    className={cn(
                      buttonVariants({ variant: "ghost", size: "icon" }),
                      "h-8 w-8 rounded-full text-slate-600 hover:bg-slate-100",
                    )}
                  />
                }
              >
                <Settings className="h-4 w-4" />
              </TooltipTrigger>
              <TooltipContent>Settings</TooltipContent>
            </Tooltip>

            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <button
                    type="button"
                    aria-label="Account menu"
                    className="inline-flex h-8 items-center gap-1.5 rounded-full pr-1.5 pl-0.5 transition-colors hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-[#2684FF]/30 focus-visible:outline-none"
                  />
                }
              >
                <Avatar className="h-7 w-7 cursor-pointer border border-slate-200 transition-transform hover:scale-105">
                  {avatarSrc ? (
                    <AvatarImage src={avatarSrc} alt={displayName} />
                  ) : null}
                  <AvatarFallback className="bg-slate-900 text-[11px] font-semibold text-white">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
              </DropdownMenuTrigger>

              <DropdownMenuContent
                align="end"
                sideOffset={8}
                className="w-72 rounded-[6px] border-slate-200 p-1.5 shadow-lg"
              >
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="px-2 py-1 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                    Account
                  </DropdownMenuLabel>

                  <div className="mb-1.5 flex items-center gap-2.5 rounded-[4px] bg-slate-50 px-2.5 py-2">
                    <Avatar className="h-9 w-9 shrink-0 border border-slate-200">
                      {avatarSrc ? (
                        <AvatarImage src={avatarSrc} alt={displayName} />
                      ) : null}
                      <AvatarFallback className="bg-slate-900 text-xs font-semibold text-white">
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
                        <p className="truncate text-xs text-slate-500">
                          {email}
                        </p>
                      ) : null}
                    </div>
                  </div>
                </DropdownMenuGroup>

                <DropdownMenuSeparator />

                <DropdownMenuGroup>
                  <DropdownMenuLabel className="px-2 py-1 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                    Settings
                  </DropdownMenuLabel>

                  <DropdownMenuItem
                    className="cursor-pointer py-2"
                    render={
                      <Link
                        href={APP_ROUTES.SETTINGS_PROFILE}
                        className="flex items-center gap-2.5 text-[13px]"
                      >
                        <UserIcon className="h-4 w-4 text-slate-500" />
                        <span>Profile</span>
                      </Link>
                    }
                  />

                  <DropdownMenuItem
                    className="cursor-pointer py-2"
                    render={
                      <Link
                        href={APP_ROUTES.SETTINGS_SECURITY}
                        className="flex items-center gap-2.5 text-[13px]"
                      >
                        <KeyRound className="h-4 w-4 text-slate-500" />
                        <span>Security &amp; sessions</span>
                      </Link>
                    }
                  />

                  <DropdownMenuItem
                    className="cursor-pointer py-2"
                    render={
                      <Link
                        href={APP_ROUTES.SETTINGS_ACCESS_CONTROL}
                        className="flex items-center gap-2.5 text-[13px]"
                      >
                        <ShieldCheck className="h-4 w-4 text-slate-500" />
                        <span>Access control &amp; API keys</span>
                      </Link>
                    }
                  />

                  <DropdownMenuItem
                    className="cursor-pointer py-2"
                    render={
                      <Link
                        href={APP_ROUTES.SETTINGS_AUDIT_LOGS}
                        className="flex items-center gap-2.5 text-[13px]"
                      >
                        <Activity className="h-4 w-4 text-slate-500" />
                        <span>Audit logs</span>
                      </Link>
                    }
                  />
                </DropdownMenuGroup>

                <DropdownMenuSeparator />

                <DropdownMenuGroup>
                  <DropdownMenuItem
                    onClick={handleLogout}
                    disabled={isLoggingOut}
                    className="cursor-pointer py-2 text-[13px] font-medium text-red-600 focus:bg-red-50 focus:text-red-700"
                  >
                    <LogOut className="mr-2.5 h-4 w-4" />
                    <span>{isLoggingOut ? "Logging out..." : "Log out"}</span>
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <div className="flex min-h-0 flex-1">
          <aside
            className={cn(
              "group/sidebar relative flex shrink-0 flex-col justify-between border-r border-slate-200 bg-[#FAFBFC] transition-all duration-200 ease-in-out",
              sidebarOpen ? "w-60" : "w-0 overflow-hidden border-r-0",
            )}
          >
            <div className="flex min-h-0 flex-1 flex-col">
              <div className="flex items-center justify-between px-4 pt-5 pb-2">
                <span className="text-base font-semibold tracking-tight text-slate-900">
                  Workspaces
                </span>
                <div className="flex items-center gap-1">
                  <Tooltip>
                    <TooltipTrigger
                      render={
                        <Link
                          href={APP_ROUTES.WORKSPACE_CREATE}
                          aria-label="Create Personal Workspace"
                          className={cn(
                            buttonVariants({ variant: "ghost", size: "icon" }),
                            "h-7 w-7 rounded-md text-slate-600 hover:bg-slate-200/70",
                          )}
                        />
                      }
                    >
                      <Plus className="h-4 w-4" />
                    </TooltipTrigger>
                    <TooltipContent>Create Personal Workspace</TooltipContent>
                  </Tooltip>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => setSidebarOpen(false)}
                    className="h-7 w-7 rounded-md text-slate-500 opacity-0 transition-opacity group-hover/sidebar:opacity-100 hover:bg-slate-200/70"
                  >
                    <PanelLeftClose className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="px-4 pt-2 pb-1.5">
                <span className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                  Accessible workspaces
                </span>
              </div>

              <ScrollArea className="flex-1 px-2">
                <div className="space-y-0.5">
                  {workspaces.filter((workspace) => workspace.status === "ACTIVE").map((workspace) => {
                    const isActive = pathname?.includes(`/workspaces/${workspace.id}`);
                    return (
                      <Link
                        key={workspace.id}
                        href={APP_ROUTES.WORKSPACE_DETAIL(workspace.id)}
                        className={cn(
                          "flex items-center gap-2.5 rounded-[4px] px-2.5 py-2 text-[13px] font-medium transition-all duration-150",
                          isActive
                            ? "bg-[#E9F2FF] font-semibold text-[#0052CC]"
                            : "text-slate-700 hover:bg-slate-200/60 hover:text-slate-900",
                        )}
                      >
                        <span
                          className={cn(
                            "flex h-6 w-6 shrink-0 items-center justify-center rounded-[4px]",
                            "bg-blue-100 text-blue-700",
                          )}
                        >
                          <Building2 className="h-3.5 w-3.5" />
                        </span>
                        <span className="truncate">{workspace.name}</span>
                      </Link>
                    );
                  })}
                </div>

                <Link
                  href={APP_ROUTES.WORKSPACES}
                  className="mt-2 flex items-center gap-2 rounded-[4px] px-2.5 py-2 text-[13px] font-medium text-slate-600 transition-colors hover:bg-slate-200/60 hover:text-slate-900"
                >
                  Manage workspaces
                </Link>
              </ScrollArea>
            </div>

            <div className="border-t border-slate-200/80 p-4 text-center">
              <p className="text-xs text-slate-500">
                {activeWorkspace
                  ? `Active workspace: ${activeWorkspace.name}`
                  : "No active workspace"}
              </p>
              <button
                type="button"
                onClick={handleFeedbackClick}
                className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 transition-colors hover:text-slate-900"
              >
                <MessageSquarePlus className="h-3.5 w-3.5" />
                {feedbackSent ? "Thanks for your feedback!" : "Give feedback"}
              </button>
            </div>
          </aside>

          {!sidebarOpen && (
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => setSidebarOpen(true)}
              className="fixed bottom-4 left-4 z-30 h-8 w-8 rounded-full bg-white shadow-md transition-transform hover:scale-105"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </Button>
          )}

          <main className="flex min-w-0 flex-1 overflow-hidden bg-white">
            {children}
          </main>
        </div>
      </div>
    </TooltipProvider>
  );
}
