"use client";

import Link from "next/link";
import { ChevronDown, Megaphone, Plus, Sparkles } from "lucide-react";
import { Project } from "@/domain/entities/project.entity";

interface ProjectLeftSidebarProps {
  projects: Project[];
  activeProjectId: string;
  onSelectProject: (projectId: string) => void;
  onNewProjectClick: () => void;
}

export function ProjectLeftSidebar({
  projects,
  activeProjectId,
  onSelectProject,
  onNewProjectClick,
}: ProjectLeftSidebarProps) {
  return (
    <aside className="flex w-60 shrink-0 flex-col justify-between border-r border-[#dcdfe4] bg-[#f7f8f9] px-3 py-4">
      <div>
        <div className="mb-3 flex items-center justify-between px-2">
          <span className="text-xs font-bold text-[#172b4d]">Projects</span>
          <button
            type="button"
            onClick={onNewProjectClick}
            aria-label="Create project"
            className="flex h-6 w-6 items-center justify-center rounded-[3px] text-[#44546f] hover:bg-[#e9ecef] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        <div className="mb-1.5 flex items-center gap-1 px-2 text-[11px] font-bold text-[#626f86] uppercase">
          <ChevronDown className="h-3 w-3" />
          <span>Recent</span>
        </div>

        <div className="space-y-1">
          {projects.map((proj) => {
            const isActive = proj.id === activeProjectId;
            return (
              <button
                key={proj.id}
                type="button"
                onClick={() => onSelectProject(proj.id)}
                className={`flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left transition cursor-pointer ${
                  isActive
                    ? "bg-[#e9f2ff] text-[#0c66e4]"
                    : "text-[#172b4d] hover:bg-[#ebecf0]"
                }`}
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-[#9f8fef] text-white">
                  <Sparkles className="h-3.5 w-3.5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs font-semibold">{proj.name}</div>
                  <div className="truncate text-[10px] text-[#626f86]">Team-managed project</div>
                </div>
              </button>
            );
          })}
        </div>

        <Link
          href="/projects"
          className="mt-3 block px-2.5 text-xs font-medium text-[#44546f] hover:text-[#172b4d]"
        >
          View all projects
        </Link>
      </div>

      <div className="space-y-1.5 border-t border-[#dcdfe4] pt-3 px-2 text-[11px] text-[#626f86]">
        <p>You&apos;re in a team-managed project</p>
        <button
          type="button"
          className="inline-flex items-center gap-1.5 font-medium text-[#44546f] hover:text-[#172b4d] cursor-pointer"
        >
          <Megaphone className="h-3.5 w-3.5" />
          <span>Give feedback</span>
        </button>
      </div>
    </aside>
  );
}
