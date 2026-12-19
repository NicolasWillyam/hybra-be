"use client";

import React, { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, CheckSquare, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { IssueDetailData } from "@/presentation/components/board/IssueDetailModal";

interface ProjectCalendarViewProps {
  issues: IssueDetailData[];
  searchQuery?: string;
  onSelectIssue: (issueId: string) => void;
  onQuickCreate: () => void;
}

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const STATUS_PILL: Record<string, string> = {
  "TO DO": "bg-slate-100 text-slate-700 border-slate-200",
  CONCEPTING: "bg-blue-50 text-[#0052CC] border-blue-200",
  DESIGN: "bg-purple-50 text-purple-700 border-purple-200",
  DONE: "bg-emerald-50 text-emerald-700 border-emerald-200",
};

function parseDayFromDueDate(
  dueDate: string | null,
  fallbackIndex: number,
): number {
  if (dueDate) {
    const match = dueDate.match(/\b(\d{1,2})\b/);
    if (match) {
      const parsed = Number(match[1]);
      if (parsed >= 1 && parsed <= 28) return parsed;
    }
  }
  const defaultDays = [4, 10, 14, 18, 22, 25];
  return defaultDays[fallbackIndex % defaultDays.length];
}

export function ProjectCalendarView({
  issues,
  searchQuery = "",
  onSelectIssue,
  onQuickCreate,
}: ProjectCalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(() => new Date(2026, 11, 1));

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthLabel = currentDate.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const filteredIssues = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return issues;
    return issues.filter(
      (i) =>
        i.title.toLowerCase().includes(q) || i.key.toLowerCase().includes(q),
    );
  }, [issues, searchQuery]);

  const calendarCells = useMemo(() => {
    const firstDayOfMonth = new Date(year, month, 1);
    const startOffset = (firstDayOfMonth.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const prevMonthDays = new Date(year, month, 0).getDate();

    const cells: {
      day: number;
      inCurrentMonth: boolean;
      isToday: boolean;
    }[] = [];

    for (let i = startOffset - 1; i >= 0; i--) {
      cells.push({
        day: prevMonthDays - i,
        inCurrentMonth: false,
        isToday: false,
      });
    }

    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({
        day: d,
        inCurrentMonth: true,
        isToday: year === 2026 && month === 11 && d === 14,
      });
    }

    while (cells.length < 35) {
      cells.push({
        day: cells.length - (startOffset + daysInMonth) + 1,
        inCurrentMonth: false,
        isToday: false,
      });
    }

    return cells;
  }, [year, month]);

  const issuesByDay = useMemo(() => {
    const map: Record<number, IssueDetailData[]> = {};
    filteredIssues.forEach((issue, idx) => {
      const day = parseDayFromDueDate(issue.dueDate, idx);
      if (!map[day]) map[day] = [];
      map[day].push(issue);
    });
    return map;
  }, [filteredIssues]);

  return (
    <div className="mt-4 flex flex-1 flex-col overflow-hidden rounded-[6px] border border-slate-200 bg-white">
      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setCurrentDate(new Date(2026, 11, 1))}
            className="h-7 rounded-[3px] border-slate-300 px-2.5 text-xs font-medium text-slate-700"
          >
            Today
          </Button>

          <div className="flex items-center gap-0.5">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setCurrentDate(new Date(year, month - 1, 1))}
              className="h-7 w-7 rounded-[3px] text-slate-600"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setCurrentDate(new Date(year, month + 1, 1))}
              className="h-7 w-7 rounded-[3px] text-slate-600"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>

          <span className="ml-1 text-sm font-semibold text-slate-900">
            {monthLabel}
          </span>
        </div>

        <span className="text-xs text-slate-500">
          {filteredIssues.length} scheduled items
        </span>
      </div>

      <div className="grid grid-cols-7 border-b border-slate-200 bg-[#FAFBFC]">
        {WEEKDAYS.map((day) => (
          <div
            key={day}
            className="border-r border-slate-200/80 px-3 py-2 text-center text-[11px] font-bold tracking-wider text-slate-500 uppercase last:border-r-0"
          >
            {day}
          </div>
        ))}
      </div>

      <div className="grid flex-1 grid-cols-7 divide-x divide-y divide-slate-200/80 overflow-y-auto">
        {calendarCells.map((cell, idx) => {
          const dayIssues = cell.inCurrentMonth
            ? (issuesByDay[cell.day] ?? [])
            : [];
          const isWeekend = idx % 7 >= 5;

          return (
            <div
              key={`${cell.inCurrentMonth}-${cell.day}-${idx}`}
              className={cn(
                "group/cell flex min-h-[116px] flex-col p-2 transition-colors",
                !cell.inCurrentMonth && "bg-slate-50/70 text-slate-400",
                cell.inCurrentMonth && isWeekend && "bg-[#FAFBFC]",
              )}
            >
              <div className="flex items-center justify-between">
                <span
                  className={cn(
                    "inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium",
                    cell.isToday
                      ? "bg-[#0052CC] font-semibold text-white"
                      : cell.inCurrentMonth
                        ? "text-slate-700"
                        : "text-slate-400",
                  )}
                >
                  {cell.day}
                </span>

                {cell.inCurrentMonth && (
                  <button
                    type="button"
                    onClick={onQuickCreate}
                    aria-label="Add issue on day"
                    className="flex h-5 w-5 items-center justify-center rounded text-slate-500 opacity-0 transition-opacity group-hover/cell:opacity-100 hover:bg-slate-200/70"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="mt-1.5 space-y-1">
                {dayIssues.map((issue) => (
                  <button
                    key={issue.id}
                    type="button"
                    onClick={() => onSelectIssue(issue.id)}
                    className={cn(
                      "flex w-full items-center gap-1.5 rounded-[3px] border px-1.5 py-1 text-left text-[11px] font-medium shadow-2xs transition-all hover:brightness-95",
                      STATUS_PILL[issue.status] ?? STATUS_PILL["TO DO"],
                    )}
                  >
                    <span className="flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[2px] bg-[#4C9AFF] text-white">
                      <CheckSquare className="h-2.5 w-2.5" />
                    </span>
                    <span className="shrink-0 font-semibold">{issue.key}</span>
                    <span className="truncate">{issue.title}</span>
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
