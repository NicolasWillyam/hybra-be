"use client";

import React, { useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  ChevronsDown,
  Equal,
  Plus,
  CalendarDays,
  Tag,
  User,
  Users,
  CheckSquare,
  ListTodo,
  Clock,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import {
  IssueDetailData,
  IssuePriorityOption,
  IssueStatusOption,
} from "@/presentation/components/board/IssueDetailModal";

export interface ListIssueRow {
  id: string;
  key: string;
  summary: string;
  status: IssueStatusOption;
  category?: string | null;
  assignee?: string | null;
  assigneeInitials?: string;
  dueDate?: string | null;
  priority: IssuePriorityOption;
  labels: string[];
  createdText: string;
  updatedText: string;
  reporter: string;
  reporterInitials: string;
  team?: string | null;
  children?: ListIssueRow[];
}

interface ProjectListViewProps {
  rows: ListIssueRow[];
  searchQuery?: string;
  onSelectIssue: (issueId: string) => void;
  onQuickCreate: () => void;
  onStatusChange?: (issueId: string, nextStatus: IssueStatusOption) => void;
}

const DEFAULT_SAMPLE_ROWS: ListIssueRow[] = [];

const STATUS_BADGE_STYLES: Record<string, string> = {
  TESTING: "bg-[#E9F2FF] text-[#0052CC]",
  DESIGN: "bg-[#E9F2FF] text-[#0052CC]",
  "TO DO": "bg-[#EBECF0] text-[#42526E]",
  CONCEPTING: "bg-[#E9F2FF] text-[#0052CC]",
  DONE: "bg-emerald-100 text-emerald-700",
};

function ListPriorityIcon({ priority }: { priority: IssuePriorityOption }) {
  if (priority === "High" || priority === "Highest") {
    return <ChevronUp className="h-4 w-4 stroke-[2.25] text-orange-500" />;
  }
  if (priority === "Low") {
    return <ChevronsDown className="h-4 w-4 stroke-[2.25] text-[#2684FF]" />;
  }
  return <Equal className="h-4 w-4 stroke-[2.25] text-amber-500" />;
}

export function buildListRowsFromDetails(
  detailsMap: Record<string, IssueDetailData>,
  searchQuery = "",
): ListIssueRow[] {
  const list = Object.values(detailsMap);
  if (list.length === 0) {
    return DEFAULT_SAMPLE_ROWS;
  }

  const mapped: ListIssueRow[] = list.map((d) => ({
    id: d.id,
    key: d.key,
    summary: d.title,
    status: d.status,
    category: d.category,
    assignee: d.assignee,
    assigneeInitials: d.assignee
      ? d.assignee
          .split(" ")
          .map((p) => p[0])
          .join("")
      : undefined,
    dueDate: d.dueDate ? `${d.dueDate}, 2025` : null,
    priority: d.priority,
    labels: d.labels,
    createdText: "25 OCT, 2025",
    updatedText: "25 OCT, 2025",
    reporter: d.reporter,
    reporterInitials: "SL",
    team: d.team,
    children: d.childIssues.map((c) => ({
      id: c.id,
      key: c.key,
      summary: c.title,
      status: c.status,
      assignee: "Sam Lee",
      assigneeInitials: c.assigneeInitials,
      dueDate: null,
      priority: c.priority,
      labels: [],
      createdText: "25 OCT, 2025",
      updatedText: "25 OCT, 2025",
      reporter: "Sam Lee",
      reporterInitials: "SL",
    })),
  }));

  if (!searchQuery.trim()) return mapped;
  const q = searchQuery.trim().toLowerCase();
  return mapped.filter(
    (row) =>
      row.summary.toLowerCase().includes(q) ||
      row.key.toLowerCase().includes(q),
  );
}

export function ProjectListView({
  rows,
  searchQuery = "",
  onSelectIssue,
  onQuickCreate,
}: ProjectListViewProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({
    "lp-5": true,
  });

  const displayRows =
    rows.length > 0
      ? rows.filter((r) => {
          if (!searchQuery.trim()) return true;
          const q = searchQuery.trim().toLowerCase();
          return (
            r.summary.toLowerCase().includes(q) ||
            r.key.toLowerCase().includes(q)
          );
        })
      : DEFAULT_SAMPLE_ROWS.filter((r) => {
          if (!searchQuery.trim()) return true;
          const q = searchQuery.trim().toLowerCase();
          return (
            r.summary.toLowerCase().includes(q) ||
            r.key.toLowerCase().includes(q)
          );
        });

  const allTopIds = displayRows.map((r) => r.id);
  const allSelected =
    allTopIds.length > 0 && allTopIds.every((id) => selectedIds.includes(id));

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(allTopIds);
    }
  };

  const toggleSelectRow = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const toggleExpand = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedIds((prev) => ({
      ...prev,
      [id]: !(prev[id] ?? true),
    }));
  };

  return (
    <div className="mt-4 w-full overflow-x-auto rounded-[6px] border border-slate-200 bg-white shadow-2xs">
      <table className="w-full min-w-[1320px] border-collapse text-left text-[13px]">
        <thead>
          <tr className="border-b border-slate-200 bg-white text-[12px] font-medium text-slate-600">
            <th className="w-10 border-r border-slate-200/80 px-3 py-2.5 text-center">
              <button
                type="button"
                onClick={toggleSelectAll}
                aria-label="Select all issues"
                className={cn(
                  "mx-auto flex h-4 w-4 items-center justify-center rounded-[3px] border transition-colors",
                  allSelected
                    ? "border-[#0052CC] bg-[#0052CC] text-white"
                    : "border-slate-300 bg-white hover:border-slate-400",
                )}
              >
                {allSelected && <Check className="h-3 w-3 stroke-[3]" />}
              </button>
            </th>
            <th className="w-16 border-r border-slate-200/80 px-3 py-2.5">
              Type
            </th>
            <th className="w-24 border-r border-slate-200/80 px-3 py-2.5">
              <span className="inline-flex items-center gap-1.5">
                <span className="text-slate-400">#</span>
                Key
              </span>
            </th>
            <th className="min-w-[260px] border-r border-slate-200/80 px-3 py-2.5">
              <span className="inline-flex items-center gap-1.5">
                <ListTodo className="h-3.5 w-3.5 text-slate-400" />
                Summary
              </span>
            </th>
            <th className="w-28 border-r border-slate-200/80 px-3 py-2.5">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-slate-400" />
                Status
              </span>
            </th>
            <th className="w-28 border-r border-slate-200/80 px-3 py-2.5">
              <span className="inline-flex items-center gap-1.5">
                <ListTodo className="h-3.5 w-3.5 text-slate-400" />
                Category
              </span>
            </th>
            <th className="w-36 border-r border-slate-200/80 px-3 py-2.5">
              <span className="inline-flex items-center gap-1.5">
                <User className="h-3.5 w-3.5 text-slate-400" />
                Assignee
              </span>
            </th>
            <th className="w-36 border-r border-slate-200/80 px-3 py-2.5">
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="h-3.5 w-3.5 text-slate-400" />
                Due Date
              </span>
            </th>
            <th className="w-24 border-r border-slate-200/80 px-3 py-2.5">
              <span className="inline-flex items-center gap-1.5">
                <ChevronUp className="h-3.5 w-3.5 text-slate-400" />
                Priority
              </span>
            </th>
            <th className="w-28 border-r border-slate-200/80 px-3 py-2.5">
              <span className="inline-flex items-center gap-1.5">
                <Tag className="h-3.5 w-3.5 text-slate-400" />
                Labels
              </span>
            </th>
            <th className="w-32 border-r border-slate-200/80 px-3 py-2.5">
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="h-3.5 w-3.5 text-slate-400" />
                Created
              </span>
            </th>
            <th className="w-32 border-r border-slate-200/80 px-3 py-2.5">
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="h-3.5 w-3.5 text-slate-400" />
                Updated
              </span>
            </th>
            <th className="w-36 border-r border-slate-200/80 px-3 py-2.5">
              <span className="inline-flex items-center gap-1.5">
                <User className="h-3.5 w-3.5 text-slate-400" />
                Reporter
              </span>
            </th>
            <th className="w-28 border-r border-slate-200/80 px-3 py-2.5">
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5 text-slate-400" />
                Team
              </span>
            </th>
            <th className="w-10 px-2.5 py-2.5 text-center">
              <Plus className="mx-auto h-3.5 w-3.5 text-slate-500" />
            </th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-200/80 bg-white text-slate-800">
          {displayRows.map((row) => {
            const hasChildren = Boolean(
              row.children && row.children.length > 0,
            );
            const isExpanded = expandedIds[row.id] ?? true;
            const isChecked = selectedIds.includes(row.id);

            return (
              <React.Fragment key={row.id}>
                <tr
                  onClick={() => onSelectIssue(row.id)}
                  className={cn(
                    "cursor-pointer transition-colors hover:bg-slate-50/90",
                    isChecked && "bg-blue-50/40",
                  )}
                >
                  <td
                    onClick={(e) => toggleSelectRow(row.id, e)}
                    className="border-r border-slate-200/70 px-3 py-2.5 text-center"
                  >
                    <span
                      className={cn(
                        "mx-auto flex h-4 w-4 items-center justify-center rounded-[3px] border transition-colors",
                        isChecked
                          ? "border-[#0052CC] bg-[#0052CC] text-white"
                          : "border-slate-300 bg-white",
                      )}
                    >
                      {isChecked && <Check className="h-3 w-3 stroke-[3]" />}
                    </span>
                  </td>

                  <td className="border-r border-slate-200/70 px-3 py-2.5">
                    <div className="flex items-center justify-center gap-1.5">
                      {hasChildren && (
                        <button
                          type="button"
                          onClick={(e) => toggleExpand(row.id, e)}
                          aria-label="Toggle child issues"
                          className="rounded p-0.5 text-slate-500 hover:bg-slate-200/70"
                        >
                          {isExpanded ? (
                            <ChevronDown className="h-3.5 w-3.5" />
                          ) : (
                            <ChevronRight className="h-3.5 w-3.5" />
                          )}
                        </button>
                      )}
                      <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] bg-[#4C9AFF] text-white">
                        <CheckSquare className="h-3 w-3" />
                      </span>
                    </div>
                  </td>

                  <td className="border-r border-slate-200/70 px-3 py-2.5 font-medium text-slate-700">
                    {row.key}
                  </td>

                  <td className="border-r border-slate-200/70 px-3 py-2.5 font-normal text-slate-800">
                    {row.summary}
                  </td>

                  <td className="border-r border-slate-200/70 px-3 py-2.5">
                    <span
                      className={cn(
                        "inline-flex items-center rounded-[3px] px-1.5 py-0.5 text-[10px] font-bold tracking-wide uppercase",
                        STATUS_BADGE_STYLES[row.status] ??
                          "bg-[#EBECF0] text-[#42526E]",
                      )}
                    >
                      {row.status}
                    </span>
                  </td>

                  <td className="border-r border-slate-200/70 px-3 py-2.5 text-slate-500">
                    {row.category ?? ""}
                  </td>

                  <td className="border-r border-slate-200/70 px-3 py-2.5">
                    {row.assignee ? (
                      <div className="flex items-center gap-2">
                        <Avatar className="h-5 w-5">
                          <AvatarFallback className="bg-[#172B4D] text-[9px] font-semibold text-white">
                            {row.assigneeInitials ?? "SL"}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-[13px] text-slate-800">
                          {row.assignee}
                        </span>
                      </div>
                    ) : null}
                  </td>

                  <td className="border-r border-slate-200/70 px-3 py-2.5">
                    {row.dueDate ? (
                      <span className="inline-flex items-center rounded-[3px] bg-[#EBECF0] px-2 py-0.5 text-[11px] font-bold tracking-wide text-slate-700 uppercase">
                        {row.dueDate}
                      </span>
                    ) : null}
                  </td>

                  <td className="border-r border-slate-200/70 px-3 py-2.5">
                    <div className="flex items-center justify-center">
                      <ListPriorityIcon priority={row.priority} />
                    </div>
                  </td>

                  <td className="border-r border-slate-200/70 px-3 py-2.5 text-slate-600">
                    {row.labels.join(", ")}
                  </td>

                  <td className="border-r border-slate-200/70 px-3 py-2.5">
                    <span className="inline-flex items-center rounded-[3px] bg-[#EBECF0] px-2 py-0.5 text-[11px] font-bold tracking-wide text-slate-700 uppercase">
                      {row.createdText}
                    </span>
                  </td>

                  <td className="border-r border-slate-200/70 px-3 py-2.5">
                    <span className="inline-flex items-center rounded-[3px] bg-[#EBECF0] px-2 py-0.5 text-[11px] font-bold tracking-wide text-slate-700 uppercase">
                      {row.updatedText}
                    </span>
                  </td>

                  <td className="border-r border-slate-200/70 px-3 py-2.5">
                    <div className="flex items-center gap-2">
                      <Avatar className="h-5 w-5">
                        <AvatarFallback className="bg-[#172B4D] text-[9px] font-semibold text-white">
                          {row.reporterInitials}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-[13px] text-slate-800">
                        {row.reporter}
                      </span>
                    </div>
                  </td>

                  <td className="border-r border-slate-200/70 px-3 py-2.5 text-slate-600">
                    {row.team ?? ""}
                  </td>

                  <td className="px-2.5 py-2.5" />
                </tr>

                {hasChildren &&
                  isExpanded &&
                  row.children!.map((child) => (
                    <tr
                      key={child.id}
                      onClick={() => onSelectIssue(row.id)}
                      className="cursor-pointer bg-white transition-colors hover:bg-slate-50/90"
                    >
                      <td className="border-r border-slate-200/70 px-3 py-2.5" />

                      <td className="border-r border-slate-200/70 px-3 py-2.5">
                        <div className="flex items-center justify-end pr-1">
                          <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] bg-[#4C9AFF] text-white">
                            <CheckSquare className="h-3 w-3" />
                          </span>
                        </div>
                      </td>

                      <td className="border-r border-slate-200/70 px-3 py-2.5 font-medium text-slate-700">
                        {child.key}
                      </td>

                      <td className="border-r border-slate-200/70 px-3 py-2.5 text-slate-800">
                        {child.summary}
                      </td>

                      <td className="border-r border-slate-200/70 px-3 py-2.5">
                        <span
                          className={cn(
                            "inline-flex items-center rounded-[3px] px-1.5 py-0.5 text-[10px] font-bold tracking-wide uppercase",
                            STATUS_BADGE_STYLES[child.status] ??
                              "bg-[#EBECF0] text-[#42526E]",
                          )}
                        >
                          {child.status}
                        </span>
                      </td>

                      <td className="border-r border-slate-200/70 px-3 py-2.5" />

                      <td className="border-r border-slate-200/70 px-3 py-2.5">
                        {child.assignee ? (
                          <div className="flex items-center gap-2">
                            <Avatar className="h-5 w-5">
                              <AvatarFallback className="bg-[#172B4D] text-[9px] font-semibold text-white">
                                {child.assigneeInitials ?? "SL"}
                              </AvatarFallback>
                            </Avatar>
                            <span className="text-[13px] text-slate-800">
                              {child.assignee}
                            </span>
                          </div>
                        ) : null}
                      </td>

                      <td className="border-r border-slate-200/70 px-3 py-2.5" />

                      <td className="border-r border-slate-200/70 px-3 py-2.5">
                        <div className="flex items-center justify-center">
                          <ListPriorityIcon priority={child.priority} />
                        </div>
                      </td>

                      <td className="border-r border-slate-200/70 px-3 py-2.5" />

                      <td className="border-r border-slate-200/70 px-3 py-2.5">
                        <span className="inline-flex items-center rounded-[3px] bg-[#EBECF0] px-2 py-0.5 text-[11px] font-bold tracking-wide text-slate-700 uppercase">
                          {child.createdText}
                        </span>
                      </td>

                      <td className="border-r border-slate-200/70 px-3 py-2.5">
                        <span className="inline-flex items-center rounded-[3px] bg-[#EBECF0] px-2 py-0.5 text-[11px] font-bold tracking-wide text-slate-700 uppercase">
                          {child.updatedText}
                        </span>
                      </td>

                      <td className="border-r border-slate-200/70 px-3 py-2.5">
                        <div className="flex items-center gap-2">
                          <Avatar className="h-5 w-5">
                            <AvatarFallback className="bg-[#172B4D] text-[9px] font-semibold text-white">
                              {child.reporterInitials}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-[13px] text-slate-800">
                            {child.reporter}
                          </span>
                        </div>
                      </td>

                      <td className="border-r border-slate-200/70 px-3 py-2.5" />

                      <td className="px-2.5 py-2.5" />
                    </tr>
                  ))}
              </React.Fragment>
            );
          })}

          <tr>
            <td colSpan={15} className="px-3 py-2.5">
              <button
                type="button"
                onClick={onQuickCreate}
                className="inline-flex items-center gap-1.5 rounded-[3px] px-1 py-0.5 text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900"
              >
                <Plus className="h-4 w-4 text-slate-600" />
                <span>Create</span>
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
