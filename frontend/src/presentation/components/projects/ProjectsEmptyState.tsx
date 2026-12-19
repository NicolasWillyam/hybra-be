"use client";

import React from "react";
import { FolderKanban } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ProjectsLoadingSkeleton() {
  return (
    <div className="mt-5 space-y-2.5">
      {[1, 2, 3].map((row) => (
        <div
          key={row}
          className="h-14 animate-pulse rounded-[6px] border border-slate-200 bg-slate-100/70"
        />
      ))}
    </div>
  );
}

interface ProjectsEmptyStateProps {
  hasActiveFilter: boolean;
  onResetFilters: () => void;
}

export function ProjectsEmptyState({
  hasActiveFilter,
  onResetFilters,
}: ProjectsEmptyStateProps) {
  return (
    <div className="mt-6 flex flex-1 flex-col items-center justify-center rounded-[8px] border border-dashed border-slate-300 bg-[#FAFBFC] py-16 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-[#0052CC]">
        <FolderKanban className="h-6 w-6" />
      </div>
      <h2 className="text-base font-semibold text-slate-900">
        {hasActiveFilter ? "No projects match your filter" : "No projects yet"}
      </h2>
      <p className="mt-1 max-w-sm text-xs text-slate-500">
        {hasActiveFilter
          ? "Try clearing your search keyword or switching back to all projects."
          : "The backend project API does not yet support associating a new project with a workspace."}
      </p>
      {hasActiveFilter ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onResetFilters}
          className="mt-4 h-8 rounded-[3px] text-xs"
        >
          Reset filters
        </Button>
      ) : (
        <Button
          type="button"
          disabled
          size="sm"
          title="Project creation is paused until workspace association is supported by the backend."
          className="mt-4 h-8 rounded-[3px] bg-[#0052CC] px-3.5 text-xs font-semibold text-white hover:bg-[#0747A6]"
        >
          Project creation unavailable
        </Button>
      )}
    </div>
  );
}
