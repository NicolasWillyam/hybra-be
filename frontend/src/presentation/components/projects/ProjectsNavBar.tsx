"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import {
  ArrowDownAZ,
  ArrowUpZA,
  Briefcase,
  LayoutGrid,
  List as ListIcon,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Star,
  X,
} from "lucide-react";
import { APP_ROUTES } from "@/shared/constants/routes";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  FilterScope,
  ViewMode,
} from "@/presentation/hooks/useProjectsDirectory";
import { cn } from "@/lib/utils";
import { UserAccountMenu } from "../layout/UserAccountMenu";

interface ProjectsNavBarProps {
  totalCount: number;
  starredCount: number;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  filterScope: FilterScope;
  onFilterScopeChange: (scope: FilterScope) => void;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  sortAsc: boolean;
  onToggleSort: () => void;
  hasActiveFilter: boolean;
  onResetFilters: () => void;
  onRefresh: () => void;
  isRefreshing?: boolean;
}

export function ProjectsNavBar({
  totalCount,
  starredCount,
  searchQuery,
  onSearchChange,
  filterScope,
  onFilterScopeChange,
  viewMode,
  onViewModeChange,
  sortAsc,
  onToggleSort,
  hasActiveFilter,
  onResetFilters,
  onRefresh,
  isRefreshing = false,
}: ProjectsNavBarProps) {
  const searchInputRef = useRef<HTMLInputElement>(null);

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
        onSearchChange("");
        searchInputRef.current?.blur();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onSearchChange]);

  return (
    <header className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <nav
            aria-label="Breadcrumb"
            className="mb-1 flex items-center gap-1.5 text-xs text-slate-500"
          >
            <Link
              href={APP_ROUTES.WORKS}
              className="inline-flex items-center gap-1 font-medium text-slate-600 transition-colors hover:text-[#0052CC]"
            >
              <Briefcase className="h-3.5 w-3.5" />
              <span>Your work</span>
            </Link>
            <span>/</span>
            <span className="font-medium text-slate-900">Projects</span>
          </nav>

          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Projects
          </h1>
          <p className="mt-0.5 text-[13px] text-slate-500">
            Manage your team&apos;s workspaces, boards, and project settings in
            one place.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onRefresh}
            disabled={isRefreshing}
            aria-label="Refresh projects"
            className="h-9 rounded-[3px] border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw
              className={cn(
                "mr-1.5 h-3.5 w-3.5",
                isRefreshing && "animate-spin",
              )}
            />
            Refresh
          </Button>

          <Button
            asChild
            className="h-9 rounded-[3px] bg-[#0052CC] px-4 text-[13px] font-semibold text-white shadow-2xs hover:bg-[#0747A6]"
          >
            <Link
              href={APP_ROUTES.ONBOARDING}
              className="flex items-center gap-1.5"
            >
              <Plus className="h-4 w-4" />
              <span>Create project</span>
            </Link>
          </Button>

          <div className="mx-0.5 hidden h-5 w-px bg-slate-200 sm:block" />

          <UserAccountMenu />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[6px] border border-slate-200 bg-[#FAFBFC] px-3 py-2">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-64 sm:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <Input
              ref={searchInputRef}
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search projects (press /)"
              className="h-8 rounded-[3px] border-slate-300 bg-white pr-7 pl-8 text-[13px] focus-visible:border-[#2684FF] focus-visible:ring-2 focus-visible:ring-[#2684FF]/20"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                aria-label="Clear search"
                className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>

          <div
            role="tablist"
            aria-label="Project scope filter"
            className="flex items-center gap-1 rounded-[4px] bg-[#EBECF0]/80 p-0.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={filterScope === "all"}
              onClick={() => onFilterScopeChange("all")}
              className={cn(
                "rounded-[3px] px-2.5 py-1 text-xs font-medium transition-colors",
                filterScope === "all"
                  ? "bg-white font-semibold text-[#0052CC] shadow-2xs"
                  : "text-slate-600 hover:text-slate-900",
              )}
            >
              All ({totalCount})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filterScope === "starred"}
              onClick={() => onFilterScopeChange("starred")}
              className={cn(
                "inline-flex items-center gap-1 rounded-[3px] px-2.5 py-1 text-xs font-medium transition-colors",
                filterScope === "starred"
                  ? "bg-white font-semibold text-[#0052CC] shadow-2xs"
                  : "text-slate-600 hover:text-slate-900",
              )}
            >
              <Star className="h-3 w-3 fill-[#FFAB00] text-[#FFAB00]" />
              <span>Starred ({starredCount})</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleSort}
            title={sortAsc ? "Sorted A to Z" : "Sorted Z to A"}
            className="inline-flex h-8 items-center gap-1.5 rounded-[3px] border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            {sortAsc ? (
              <ArrowDownAZ className="h-3.5 w-3.5 text-slate-500" />
            ) : (
              <ArrowUpZA className="h-3.5 w-3.5 text-slate-500" />
            )}
            <span>{sortAsc ? "A–Z" : "Z–A"}</span>
          </button>

          {hasActiveFilter ? (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex h-8 items-center gap-1 rounded-[3px] px-2 text-xs font-medium text-[#0052CC] hover:bg-[#E9F2FF]"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset</span>
            </button>
          ) : null}
        </div>

        <div className="flex items-center gap-1 rounded-[4px] border border-slate-200 bg-white p-0.5">
          <button
            type="button"
            onClick={() => onViewModeChange("table")}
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
            onClick={() => onViewModeChange("grid")}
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
    </header>
  );
}
