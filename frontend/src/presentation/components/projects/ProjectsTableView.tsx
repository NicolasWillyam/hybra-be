"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpDown, Kanban, MoreHorizontal, Star } from "lucide-react";
import { Project } from "@/domain/entities/project.entity";
import { APP_ROUTES } from "@/shared/constants/routes";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

const PROJECT_ACCENTS = [
  "bg-indigo-100 text-indigo-600",
  "bg-blue-100 text-[#0052CC]",
  "bg-purple-100 text-purple-600",
  "bg-emerald-100 text-emerald-600",
  "bg-amber-100 text-amber-700",
];

interface ProjectsTableViewProps {
  projects: Project[];
  starredIds: Record<string, boolean>;
  onToggleStar: (id: string, e?: React.MouseEvent) => void;
  onToggleSort: () => void;
}

export function ProjectsTableView({
  projects,
  starredIds,
  onToggleStar,
  onToggleSort,
}: ProjectsTableViewProps) {
  return (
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
                onClick={onToggleSort}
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
          {projects.map((p, idx) => {
            const isStarred = Boolean(starredIds[p.id]);
            const accentClass = PROJECT_ACCENTS[idx % PROJECT_ACCENTS.length];

            return (
              <tr
                key={p.id}
                className="group transition-colors hover:bg-slate-50/90"
              >
                <td className="px-3 py-3 text-center">
                  <button
                    type="button"
                    onClick={(e) => onToggleStar(p.id, e)}
                    aria-label={isStarred ? "Unstar project" : "Star project"}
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
                  <Link
                    href={APP_ROUTES.PROJECT_BOARD(p.id)}
                    className="flex items-center gap-3"
                  >
                    <span
                      className={cn(
                        "flex h-7 w-7 shrink-0 items-center justify-center rounded-[4px]",
                        accentClass,
                      )}
                    >
                      <Kanban className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-[#0052CC] group-hover:underline">
                        {p.name}
                      </p>
                      {p.description ? (
                        <p className="line-clamp-1 text-xs text-slate-500">
                          {p.description}
                        </p>
                      ) : null}
                    </div>
                  </Link>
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
                  Team-managed software
                </td>

                <td className="px-3 py-3">
                  <div className="flex items-center gap-2">
                    <Avatar className="h-6 w-6">
                      <AvatarFallback className="bg-[#172B4D] text-[10px] font-semibold text-white">
                        SL
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-[13px] text-slate-800">Sam Lee</span>
                  </div>
                </td>

                <td className="px-3 py-3 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <Link
                      href={APP_ROUTES.PROJECT_BOARD(p.id)}
                      className="rounded-[3px] bg-[#E9F2FF] px-2.5 py-1 text-xs font-semibold text-[#0052CC] transition-colors hover:bg-blue-100"
                    >
                      Board
                    </Link>
                    <Link
                      href={APP_ROUTES.PROJECT_LIST(p.id)}
                      className="rounded-[3px] bg-[#F1F2F4] px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-200/80"
                    >
                      List
                    </Link>
                  </div>
                </td>

                <td className="px-3 py-3 text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 rounded-[3px] text-slate-500 hover:bg-slate-200/70"
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-44">
                      <DropdownMenuItem asChild>
                        <Link href={APP_ROUTES.PROJECT_BOARD(p.id)}>
                          Open Board
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link href={APP_ROUTES.PROJECT_LIST(p.id)}>
                          Open List
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem asChild>
                        <Link href={APP_ROUTES.PROJECT_SETTINGS(p.id)}>
                          Project settings
                        </Link>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
