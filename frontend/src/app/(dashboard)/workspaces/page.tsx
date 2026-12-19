"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Building2, Plus, RefreshCw, Search } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Workspace } from "@/domain/entities/workspace.entity";
import { useWorkspaceContext } from "@/presentation/providers/WorkspaceProvider";
import {
  WorkspaceEmptyState,
  WorkspaceErrorState,
  WorkspaceLoadingState,
} from "@/presentation/components/workspace/WorkspaceFeedback";

function formatDate(value?: string): string {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ""
    : new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(date);
}

function WorkspaceCard({ workspace, isActive }: { workspace: Workspace; isActive: boolean }) {
  return (
    <Link
      href={`/workspaces/${workspace.id}`}
      className="group flex items-center justify-between gap-4 rounded-lg border border-slate-200 bg-white p-4 transition-colors hover:border-blue-300 hover:bg-blue-50/30"
    >
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-blue-50 text-blue-700">
          <Building2 className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="truncate font-semibold text-slate-900">{workspace.name}</h2>
            {isActive ? (
              <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-semibold text-blue-800">
                Active
              </span>
            ) : null}
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                workspace.status === "ACTIVE"
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {workspace.status === "ACTIVE" ? "Active" : "Archived"}
            </span>
          </div>
          <p className="mt-0.5 truncate text-xs text-slate-500">
            {workspace.slug}
            {workspace.updatedAt ? ` · Updated ${formatDate(workspace.updatedAt)}` : ""}
          </p>
        </div>
      </div>
      <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-blue-700" />
    </Link>
  );
}

export default function WorkspacesPage() {
  const router = useRouter();
  const {
    workspaces,
    activeWorkspace,
    isLoading,
    isRefreshing,
    error,
    refreshWorkspaces,
  } = useWorkspaceContext();
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return workspaces.filter((workspace) =>
      !query || `${workspace.name} ${workspace.slug}`.toLocaleLowerCase().includes(query),
    );
  }, [search, workspaces]);

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col overflow-y-auto px-5 py-7 sm:px-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">Workspace directory</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">Workspaces</h1>
          <p className="mt-1 max-w-xl text-sm text-slate-600">
            View workspaces you belong to and choose the active workspace for the application.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => void refreshWorkspaces()}
            disabled={isRefreshing}
          >
            <RefreshCw className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <Link href="/workspaces/create" className={buttonVariants()}>
            <Plus className="h-4 w-4" />
            Create workspace
          </Link>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between gap-3">
        <label className="relative block w-full max-w-sm">
          <span className="sr-only">Search workspaces</span>
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search workspaces"
            className="pl-9"
          />
        </label>
        {activeWorkspace ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => router.push(`/workspaces/${activeWorkspace.id}`)}
            className="hidden sm:inline-flex"
          >
            Open active workspace
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        ) : null}
      </div>

      {isLoading ? <WorkspaceLoadingState /> : null}
      {!isLoading && error ? (
        <WorkspaceErrorState
          message={error}
          onRetry={() => void refreshWorkspaces()}
          isRetrying={isRefreshing}
        />
      ) : null}
      {!isLoading && !error && workspaces.length === 0 ? <WorkspaceEmptyState /> : null}
      {!isLoading && !error && workspaces.length > 0 ? (
        <div className="mt-4 space-y-2.5">
          {filtered.map((workspace) => (
            <WorkspaceCard
              key={workspace.id}
              workspace={workspace}
              isActive={workspace.id === activeWorkspace?.id}
            />
          ))}
          {filtered.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-300 px-4 py-10 text-center text-sm text-slate-600">
              No workspaces match “{search}”. Clear the search to see all workspaces.
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
