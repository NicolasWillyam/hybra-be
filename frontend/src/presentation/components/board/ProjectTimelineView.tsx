"use client";

import React, { useMemo, useState } from "react";
import { CheckSquare, Plus } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { IssueDetailData } from "@/presentation/components/board/IssueDetailModal";

interface ProjectTimelineViewProps {
  issues: IssueDetailData[];
  searchQuery?: string;
  onSelectIssue: (issueId: string) => void;
  onQuickCreate: () => void;
}

const TIMELINE_WEEKS = [
  "W1 · Oct",
  "W2 · Oct",
  "W3 · Oct",
  "W4 · Oct",
  "W1 · Nov",
  "W2 · Nov",
  "W3 · Nov",
  "W4 · Nov",
  "W1 · Dec",
  "W2 · Dec",
  "W3 · Dec",
  "W4 · Dec",
];

const BAR_COLORS: Record<string, string> = {
  "TO DO": "bg-[#DFE1E6] text-slate-800 border-slate-300",
  CONCEPTING: "bg-[#2684FF] text-white border-[#0052CC]",
  DESIGN: "bg-[#6554C0] text-white border-[#5243AA]",
  DONE: "bg-[#36B37E] text-white border-emerald-600",
};

export function ProjectTimelineView({
  issues,
  searchQuery = "",
  onSelectIssue,
  onQuickCreate,
}: ProjectTimelineViewProps) {
  const [zoom, setZoom] = useState<"Weeks" | "Months">("Weeks");

  const filteredIssues = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return issues;
    return issues.filter(
      (i) =>
        i.title.toLowerCase().includes(q) || i.key.toLowerCase().includes(q),
    );
  }, [issues, searchQuery]);

  return (
    <div className="mt-4 flex flex-1 flex-col overflow-hidden rounded-[6px] border border-slate-200 bg-white">
      <div className="flex flex-1 overflow-x-auto">
        <div className="w-72 shrink-0 border-r border-slate-200 bg-white">
          <div className="flex h-10 items-center justify-between border-b border-slate-200 px-3.5 text-xs font-semibold text-slate-600">
            <span>Work items</span>
            <span>{filteredIssues.length}</span>
          </div>

          <div className="divide-y divide-slate-100">
            {filteredIssues.map((issue) => (
              <button
                key={issue.id}
                type="button"
                onClick={() => onSelectIssue(issue.id)}
                className="flex h-11 w-full items-center gap-2 px-3.5 text-left text-[13px] transition-colors hover:bg-slate-50"
              >
                <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] bg-[#4C9AFF] text-white">
                  <CheckSquare className="h-3 w-3" />
                </span>
                <span className="shrink-0 text-xs font-medium text-slate-500">
                  {issue.key}
                </span>
                <span className="truncate font-medium text-slate-800">
                  {issue.title}
                </span>
              </button>
            ))}

            <button
              type="button"
              onClick={onQuickCreate}
              className="flex h-10 w-full items-center gap-1.5 px-3.5 text-left text-[13px] font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
            >
              <Plus className="h-4 w-4" />
              <span>Create</span>
            </button>
          </div>
        </div>

        <div className="relative min-w-[840px] flex-1 bg-[#FAFBFC]">
          <div className="grid h-10 grid-cols-12 border-b border-slate-200 bg-white">
            {TIMELINE_WEEKS.map((label, idx) => (
              <div
                key={label}
                className={cn(
                  "flex items-center justify-center border-r border-slate-200/70 text-[11px] font-medium text-slate-500 last:border-r-0",
                  idx === 9 && "bg-blue-50/60 font-semibold text-[#0052CC]",
                )}
              >
                {zoom === "Months" ? label.split("·")[1]?.trim() : label}
              </div>
            ))}
          </div>

          <div
            className="pointer-events-none absolute top-10 bottom-0 z-10 w-[2px] bg-rose-500/80"
            style={{ left: "79%" }}
          >
            <span className="absolute -top-0 -translate-x-1/2 rounded-b bg-rose-500 px-1.5 py-0.5 text-[9px] font-bold text-white uppercase">
              Today
            </span>
          </div>

          <div className="divide-y divide-slate-200/60">
            {filteredIssues.map((issue, idx) => {
              const startCol = (idx * 2) % 8;
              const spanCols = Math.min(4, 12 - startCol);

              return (
                <div
                  key={issue.id}
                  className="relative grid h-11 grid-cols-12 items-center"
                >
                  {Array.from({ length: 12 }).map((_, cIdx) => (
                    <div
                      key={cIdx}
                      className="h-full border-r border-slate-200/50 last:border-r-0"
                    />
                  ))}

                  <button
                    type="button"
                    onClick={() => onSelectIssue(issue.id)}
                    style={{
                      gridColumn: `${startCol + 1} / span ${spanCols}`,
                    }}
                    className={cn(
                      "absolute inset-x-1.5 flex h-7 items-center justify-between gap-2 rounded-[4px] border px-2.5 text-xs font-medium shadow-2xs transition-transform hover:scale-[1.01]",
                      BAR_COLORS[issue.status] ?? BAR_COLORS["TO DO"],
                    )}
                  >
                    <span className="truncate">{issue.title}</span>
                    <Avatar className="h-4 w-4 shrink-0">
                      <AvatarFallback className="bg-slate-900 text-[8px] font-bold text-white">
                        {issue.assignee ? "SL" : "CS"}
                      </AvatarFallback>
                    </Avatar>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-1 border-t border-slate-200 bg-white px-4 py-2">
        {(["Weeks", "Months"] as const).map((mode) => (
          <button
            key={mode}
            type="button"
            onClick={() => setZoom(mode)}
            className={cn(
              "rounded-[3px] px-2.5 py-1 text-xs font-medium transition-colors",
              zoom === mode
                ? "bg-[#E9F2FF] font-semibold text-[#0052CC]"
                : "text-slate-600 hover:bg-slate-100",
            )}
          >
            {mode}
          </button>
        ))}
      </div>
    </div>
  );
}
