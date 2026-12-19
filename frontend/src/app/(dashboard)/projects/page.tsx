"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  Star,
  Plus,
  LayoutGrid,
  List as ListIcon,
  Kanban,
  ArrowUpDown,
  FolderKanban,
} from "lucide-react";
import { Project } from "@/domain/entities/project.entity";
import { container } from "@/infrastructure/config/container";
import { safeApiErrorMessage } from "@/infrastructure/http/safe-api-error-message";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type ViewMode = "table" | "grid";
type FilterScope = "all" | "starred";

const PROJECT_ACCENTS = [
  "bg-indigo-100 text-indigo-600",
  "bg-blue-100 text-[#0052CC]",
  "bg-purple-100 text-purple-600",
  "bg-emerald-100 text-emerald-600",
  "bg-amber-100 text-amber-700",
];

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loadedPageKey, setLoadedPageKey] = useState("");
  const [failedPageKey, setFailedPageKey] = useState("");
  const [loadError, setLoadError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);
  const [totalProjects, setTotalProjects] = useState(0);
  const [pageIndex, setPageIndex] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterScope, setFilterScope] = useState<FilterScope>("all");
  const [viewMode, setViewMode] = useState<ViewMode>("table");
  const [sortAsc, setSortAsc] = useState(true);
  const [starredIds, setStarredIds] = useState<Record<string, boolean>>({});

  const searchTerm = searchQuery.trim();
  const pageKey = `${searchTerm}:${pageIndex}`;
  const pageSize = 20;

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      void container.useCases.getProjects
        .execute({
          offset: pageIndex * pageSize,
          limit: pageSize,
          search: searchTerm,
        })
        .then((page) => {
        if (!active) return;
        setProjects(page.items);
        setTotalProjects(page.total);
        setLoadedPageKey(pageKey);
        setFailedPageKey("");
        setLoadError(null);
        if (page.items.length > 0) {
          setStarredIds((prev) =>
            Object.keys(prev).length > 0 ? prev : { [page.items[0].id]: true },
          );
        }
      })
      .catch((error: unknown) => {
        if (!active) return;
        setFailedPageKey(pageKey);
        setLoadError(safeApiErrorMessage(error, "Projects could not be loaded."));
      });
    }, 250);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [pageIndex, pageKey, retryKey, searchTerm]);

  const toggleStar = (id: string, e?: React.MouseEvent) => {
    e?.preventDefault();
    e?.stopPropagation();
    setStarredIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const filteredProjects = useMemo(() => {
    return projects
      .filter((p) => {
        if (filterScope === "starred" && !starredIds[p.id]) return false;
        return true;
      })
      .sort((a, b) => {
        const starDiff =
          Number(Boolean(starredIds[b.id])) - Number(Boolean(starredIds[a.id]));
        if (starDiff !== 0) return starDiff;
        const cmp = a.name.localeCompare(b.name);
        return sortAsc ? cmp : -cmp;
      });
  }, [projects, filterScope, starredIds, sortAsc]);

  const loading = loadedPageKey !== pageKey && failedPageKey !== pageKey;

  const starredCount = useMemo(
    () => projects.filter((p) => starredIds[p.id]).length,
    [projects, starredIds],
  );

  return (
    <div className="mx-auto flex w-full max-w-[1360px] flex-1 flex-col px-6 py-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            All projects
          </h1>
          <p className="mt-0.5 text-[13px] text-slate-500">
            Projects you are a member of across your account.
          </p>
        </div>

        <Button
          type="button"
          disabled
          title="The backend does not support workspace association on project creation."
          className="h-9 flex gap-1.5 rounded-[3px] bg-[#0052CC] px-4 text-[13px] font-semibold text-white shadow-2xs hover:bg-[#0747A6]"
        >
          <Plus className="h-4 w-4" />
          Project creation unavailable
        </Button>
      </div>

      <div role="note" className="mt-4 rounded-md border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-950">
        This read-only list uses the backend&apos;s project-membership filter and is not scoped to the selected workspace. Project detail, board, settings, and mutation routes are paused because the API lacks workspace association and consistent project-level authorization.
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative w-64">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <Input
              value={searchQuery}
              onChange={(e) => {
                setPageIndex(0);
                setSearchQuery(e.target.value);
              }}
              placeholder="Search projects"
              className="h-8 rounded-[3px] border-slate-300 bg-white pl-8 text-[13px] focus-visible:border-[#2684FF] focus-visible:ring-2 focus-visible:ring-[#2684FF]/20"
            />
          </div>

          <div className="flex items-center gap-1 rounded-[4px] bg-[#F1F2F4] p-0.5">
            <button
              type="button"
              onClick={() => setFilterScope("all")}
              className={cn(
                "rounded-[3px] px-2.5 py-1 text-xs font-medium transition-colors",
                filterScope === "all"
                  ? "bg-white font-semibold text-[#0052CC] shadow-2xs"
                  : "text-slate-600 hover:text-slate-900",
              )}
            >
              All ({totalProjects})
            </button>
            <button
              type="button"
              onClick={() => setFilterScope("starred")}
              className={cn(
                "inline-flex items-center gap-1 rounded-[3px] px-2.5 py-1 text-xs font-medium transition-colors",
                filterScope === "starred"
                  ? "bg-white font-semibold text-[#0052CC] shadow-2xs"
                  : "text-slate-600 hover:text-slate-900",
              )}
            >
              <Star className="h-3 w-3 fill-[#FFAB00] text-[#FFAB00]" />
              Starred ({starredCount})
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1 rounded-[4px] border border-slate-200 bg-white p-0.5">
          <button
            type="button"
            onClick={() => setViewMode("table")}
            aria-label="Table view"
            className={cn(
              "inline-flex h-7 items-center gap-1.5 rounded-[3px] px-2.5 text-xs font-medium transition-colors",
              viewMode === "table"
                ? "bg-[#E9F2FF] font-semibold text-[#0052CC]"
                : "text-slate-600 hover:bg-slate-100",
            )}
          >
            <ListIcon className="h-3.5 w-3.5" />
            <span>List</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode("grid")}
            aria-label="Grid view"
            className={cn(
              "inline-flex h-7 items-center gap-1.5 rounded-[3px] px-2.5 text-xs font-medium transition-colors",
              viewMode === "grid"
                ? "bg-[#E9F2FF] font-semibold text-[#0052CC]"
                : "text-slate-600 hover:bg-slate-100",
            )}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            <span>Cards</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="mt-5 space-y-2.5">
          {[1, 2, 3].map((row) => (
            <div
              key={row}
              className="h-14 animate-pulse rounded-[6px] border border-slate-200 bg-slate-100/70"
            />
          ))}
        </div>
      ) : failedPageKey === pageKey ? (
        <div role="alert" className="mt-5 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <p>{loadError ?? "Projects could not be loaded."}</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-3"
            onClick={() => {
              setFailedPageKey("");
              setLoadError(null);
              setRetryKey((key) => key + 1);
            }}
          >
            Retry
          </Button>
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="mt-6 flex flex-1 flex-col items-center justify-center rounded-[8px] border border-dashed border-slate-300 bg-[#FAFBFC] py-16 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-[#0052CC]">
            <FolderKanban className="h-6 w-6" />
          </div>
          <h2 className="text-base font-semibold text-slate-900">
            {searchQuery || filterScope === "starred"
              ? "No projects match your filter"
              : "No projects yet"}
          </h2>
          <p className="mt-1 max-w-sm text-xs text-slate-500">
            {searchQuery || filterScope === "starred"
              ? "Try clearing your search keyword or switching back to all projects."
              : "The API does not yet support creating a project within a workspace."}
          </p>
          {searchQuery || filterScope === "starred" ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setPageIndex(0);
                setSearchQuery("");
                setFilterScope("all");
              }}
              className="mt-4 h-8 rounded-[3px] text-xs"
            >
              Reset filters
            </Button>
          ) : (
            <p className="mt-4 text-xs font-medium text-amber-800">
              Project creation is blocked until the API supports workspace association.
            </p>
          )}
        </div>
      ) : viewMode === "table" ? (
        <div className="mt-4 overflow-x-auto rounded-[6px] border border-slate-200 bg-white shadow-2xs">
          <table className="w-full min-w-[780px] border-collapse text-left text-[13px]">
            <thead>
              <tr className="border-b border-slate-200 bg-[#FAFBFC] text-[12px] font-semibold text-slate-600">
                <th className="w-10 px-3 py-2.5 text-center">
                  <Star className="mx-auto h-3.5 w-3.5 text-slate-400" />
                </th>
                <th className="px-3 py-2.5">
                  <button
                    type="button"
                    onClick={() => setSortAsc((prev) => !prev)}
                    className="inline-flex items-center gap-1 hover:text-slate-900"
                  >
                    <span>Name</span>
                    <ArrowUpDown className="h-3 w-3 text-slate-400" />
                  </button>
                </th>
                <th className="w-28 px-3 py-2.5">Key</th>
                <th className="w-52 px-3 py-2.5">Type</th>
                <th className="w-44 px-3 py-2.5">Lead</th>
                <th className="w-48 px-3 py-2.5 text-right">Quick views</th>
                <th className="w-12 px-3 py-2.5 text-right" />
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-200/80">
              {filteredProjects.map((p, idx) => {
                const isStarred = Boolean(starredIds[p.id]);
                const accentClass =
                  PROJECT_ACCENTS[idx % PROJECT_ACCENTS.length];

                return (
                  <tr
                    key={p.id}
                    className="group transition-colors hover:bg-slate-50/90"
                  >
                    <td className="px-3 py-3 text-center">
                      <button
                        type="button"
                        onClick={(e) => toggleStar(p.id, e)}
                        aria-label={
                          isStarred ? "Unstar project" : "Star project"
                        }
                        className="rounded p-1 text-slate-400 transition-colors hover:bg-slate-200/60 hover:text-amber-500"
                      >
                        <Star
                          className={cn(
                            "h-4 w-4",
                            isStarred && "fill-[#FFAB00] text-[#FFAB00]",
                          )}
                        />
                      </button>
                    </td>

                    <td className="px-3 py-3">
                      <div className="flex items-center gap-3">
                        <span
                          className={cn(
                            "flex h-7 w-7 shrink-0 items-center justify-center rounded-[4px]",
                            accentClass,
                          )}
                        >
                          <Kanban className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-slate-900">
                            {p.name}
                          </p>
                          {p.description && (
                            <p className="line-clamp-1 text-xs text-slate-500">
                              {p.description}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="px-3 py-3">
                      <Badge
                        variant="secondary"
                        className="rounded-[3px] bg-[#EBECF0] px-2 py-0.5 text-[11px] font-bold tracking-wide text-slate-700 uppercase"
                      >
                        {p.key}
                      </Badge>
                    </td>

                    <td className="px-3 py-3 text-xs text-slate-600">
                      {p.projectTypeKey ?? "Type unavailable"}
                    </td>

                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2">
                        <Avatar className="h-6 w-6">
                          <AvatarFallback className="bg-[#172B4D] text-[10px] font-semibold text-white">
                            {p.leadId ? "ID" : "—"}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-[13px] text-slate-800">
                          {p.leadId ? "Assigned lead" : "No lead assigned"}
                        </span>
                      </div>
                    </td>

                    <td className="px-3 py-3 text-right">
                      <span className="text-xs text-amber-800" title="The backend cannot scope this project to a workspace or verify object access.">
                        Scope required
                      </span>
                    </td>

                    <td className="px-3 py-3 text-right">
                      <span aria-label="Project actions unavailable" className="text-xs text-slate-400">—</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((p, idx) => {
            const isStarred = Boolean(starredIds[p.id]);
            const accentClass = PROJECT_ACCENTS[idx % PROJECT_ACCENTS.length];

            return (
              <div
                key={p.id}
                className="group relative flex flex-col justify-between overflow-hidden rounded-[8px] border border-slate-200 bg-white shadow-2xs transition-all duration-150 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
              >
                <div className="h-1.5 w-full bg-gradient-to-r from-[#0052CC] to-[#4C9AFF]" />

                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={cn(
                          "flex h-9 w-9 shrink-0 items-center justify-center rounded-[6px]",
                          accentClass,
                        )}
                      >
                        <Kanban className="h-5 w-5" />
                      </span>
                      <div className="min-w-0">
                        <h2 className="truncate text-[15px] font-semibold text-slate-900">
                          {p.name}
                        </h2>
                        <p className="text-[11px] font-medium text-slate-500">
                          {p.key} · {p.projectTypeKey ?? "Type unavailable"}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => toggleStar(p.id, e)}
                      aria-label={isStarred ? "Unstar project" : "Star project"}
                      className="rounded p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-amber-500"
                    >
                      <Star
                        className={cn(
                          "h-4 w-4",
                          isStarred && "fill-[#FFAB00] text-[#FFAB00]",
                        )}
                      />
                    </button>
                  </div>

                  <p className="mt-3 line-clamp-2 min-h-[36px] text-xs leading-relaxed text-slate-600">
                    {p.description || "No description provided."}
                  </p>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                    <div className="flex items-center gap-1.5">
                      <Avatar className="h-5 w-5">
                        <AvatarFallback className="bg-[#172B4D] text-[9px] font-semibold text-white">
                          {p.leadId ? "ID" : "—"}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-[11px] text-slate-500">
                        {p.leadId ? "Assigned lead" : "No lead assigned"}
                      </span>
                    </div>

                    <span className="text-xs text-amber-800" title="The backend cannot scope this project to a workspace or verify object access.">
                      Scope required
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
      {!loading && failedPageKey !== pageKey && totalProjects > pageSize ? (
        <div className="mt-4 flex items-center justify-between text-sm text-slate-600">
          <span>
            Showing {pageIndex * pageSize + 1}–{Math.min((pageIndex + 1) * pageSize, totalProjects)} of {totalProjects}
          </span>
          <div className="flex gap-2">
            <Button type="button" variant="outline" size="sm" disabled={pageIndex === 0} onClick={() => setPageIndex((page) => Math.max(0, page - 1))}>
              Previous
            </Button>
            <Button type="button" variant="outline" size="sm" disabled={(pageIndex + 1) * pageSize >= totalProjects} onClick={() => setPageIndex((page) => page + 1)}>
              Next
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
