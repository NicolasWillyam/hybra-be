"use client";

import React from "react";
import Link from "next/link";
import { ExternalLink, Kanban, Settings, Star } from "lucide-react";
import { Project } from "@/domain/entities/project.entity";
import { APP_ROUTES } from "@/shared/constants/routes";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

const PROJECT_ACCENTS = [
  "bg-indigo-100 text-indigo-600",
  "bg-blue-100 text-[#0052CC]",
  "bg-purple-100 text-purple-600",
  "bg-emerald-100 text-emerald-600",
  "bg-amber-100 text-amber-700",
];

interface ProjectsGridViewProps {
  projects: Project[];
  starredIds: Record<string, boolean>;
  onToggleStar: (id: string, e?: React.MouseEvent) => void;
}

export function ProjectsGridView({
  projects,
  starredIds,
  onToggleStar,
}: ProjectsGridViewProps) {
  return (
    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {projects.map((p, idx) => {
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
                <Link
                  href={APP_ROUTES.PROJECT_BOARD(p.id)}
                  className="flex min-w-0 items-center gap-2.5"
                >
                  <span
                    className={cn(
                      "flex h-9 w-9 shrink-0 items-center justify-center rounded-[6px]",
                      accentClass,
                    )}
                  >
                    <Kanban className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <h2 className="truncate text-[15px] font-semibold text-slate-900 group-hover:text-[#0052CC]">
                      {p.name}
                    </h2>
                    <p className="text-[11px] font-medium text-slate-500">
                      {p.key} · Team-managed software
                    </p>
                  </div>
                </Link>

                <button
                  type="button"
                  onClick={(e) => onToggleStar(p.id, e)}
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
                {p.description ||
                  "Track issues, plan sprints, and collaborate across your team."}
              </p>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <div className="flex items-center gap-1.5">
                  <Avatar className="h-5 w-5">
                    <AvatarFallback className="bg-[#172B4D] text-[9px] font-semibold text-white">
                      SL
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-[11px] text-slate-500">
                    Lead: Sam Lee
                  </span>
                </div>

                <div className="flex items-center gap-1.5 text-xs font-medium">
                  <Link
                    href={APP_ROUTES.PROJECT_BOARD(p.id)}
                    className="inline-flex items-center gap-1 rounded-[3px] bg-[#E9F2FF] px-2 py-1 font-semibold text-[#0052CC] hover:bg-blue-100"
                  >
                    <span>Board</span>
                    <ExternalLink className="h-3 w-3" />
                  </Link>
                  <Link
                    href={APP_ROUTES.PROJECT_LIST(p.id)}
                    className="rounded-[3px] px-2 py-1 text-slate-600 hover:bg-slate-100"
                  >
                    List
                  </Link>
                  <Link
                    href={APP_ROUTES.PROJECT_SETTINGS(p.id)}
                    aria-label="Project settings"
                    className="rounded-[3px] p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                  >
                    <Settings className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}