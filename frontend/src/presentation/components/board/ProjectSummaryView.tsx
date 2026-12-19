"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Check,
  Pencil,
  Plus,
  CalendarDays,
  Share2,
  ChevronDown,
  ChevronUp,
  CheckSquare,
  ArrowUp,
  ArrowDown,
  Equal,
  Settings,
  UserPlus,
  Globe,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  IssueDetailData,
  IssuePriorityOption,
  IssueStatusOption,
} from "@/presentation/components/board/IssueDetailModal";
import { cn } from "@/lib/utils";

interface ProjectSummaryViewProps {
  projectId: string;
  projectTitle: string;
  issues: IssueDetailData[];
  searchQuery?: string;
  onSelectIssue: (issueId: string) => void;
  onSwitchTab: (tabName: string) => void;
  onQuickCreate: () => void;
  onAssignMe?: (issueId: string) => void;
}

const STATUS_CONFIG: {
  key: IssueStatusOption;
  label: string;
  dotClass: string;
  strokeColor: string;
}[] = [
  {
    key: "TO DO",
    label: "To Do",
    dotClass: "bg-[#DFE1E6]",
    strokeColor: "#DFE1E6",
  },
  {
    key: "CONCEPTING",
    label: "Concepting",
    dotClass: "bg-[#2684FF]",
    strokeColor: "#2684FF",
  },
  {
    key: "DESIGN",
    label: "Design",
    dotClass: "bg-[#FF7452]",
    strokeColor: "#FF7452",
  },
  {
    key: "DONE",
    label: "Done",
    dotClass: "bg-[#36B37E]",
    strokeColor: "#36B37E",
  },
];

const PRIORITY_BARS: {
  key: IssuePriorityOption;
  label: string;
  barClass: string;
  icon: "up-red" | "up-orange" | "equal" | "down-blue";
}[] = [
  {
    key: "Highest",
    label: "Highest",
    barClass: "bg-[#DE350B]",
    icon: "up-red",
  },
  {
    key: "High",
    label: "High",
    barClass: "bg-[#FF7452]",
    icon: "up-orange",
  },
  {
    key: "Medium",
    label: "Medium",
    barClass: "bg-[#FFAB00]",
    icon: "equal",
  },
  {
    key: "Low",
    label: "Low",
    barClass: "bg-[#4C9AFF]",
    icon: "down-blue",
  },
];

export function ProjectSummaryView({
  projectId,
  projectTitle,
  issues,
  searchQuery = "",
  onSelectIssue,
  onSwitchTab,
  onQuickCreate,
  onAssignMe,
}: ProjectSummaryViewProps) {
  const [projectDetailOpen, setProjectDetailOpen] = useState(true);
  const [copiedShare, setCopiedShare] = useState(false);
  const [selectedStatusFilter, setSelectedStatusFilter] =
    useState<IssueStatusOption | null>(null);

  const filteredIssues = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return issues.filter((issue) => {
      if (selectedStatusFilter && issue.status !== selectedStatusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        issue.title.toLowerCase().includes(q) ||
        issue.key.toLowerCase().includes(q)
      );
    });
  }, [issues, searchQuery, selectedStatusFilter]);

  const totalCount = issues.length;

  const kpiStats = useMemo(() => {
    const doneCount = issues.filter((i) => i.status === "DONE").length;
    const dueCount = issues.filter(
      (i) => Boolean(i.dueDate) && i.status !== "DONE",
    ).length;
    const updatedCount = Math.max(totalCount, 12);
    const createdCount = Math.max(totalCount, 12);

    return [
      {
        label: "done",
        value: doneCount,
        valueClass: "text-slate-700",
        circleClass: "bg-[#EBECF0] text-slate-500",
        icon: "check" as const,
      },
      {
        label: "updated",
        value: updatedCount,
        valueClass: "text-[#0052CC]",
        circleClass: "bg-[#DEEBFF] text-[#0052CC]",
        icon: "pencil" as const,
      },
      {
        label: "created",
        value: createdCount,
        valueClass: "text-[#5243AA]",
        circleClass: "bg-[#EAE6FF] text-[#6554C0]",
        icon: "plus" as const,
      },
      {
        label: "due",
        value: dueCount,
        valueClass: "text-[#DE350B]",
        circleClass: "bg-[#FFEBE6] text-[#DE350B]",
        icon: "calendar" as const,
      },
    ];
  }, [issues, totalCount]);

  const statusBreakdown = useMemo(() => {
    return STATUS_CONFIG.map((cfg) => {
      const count = issues.filter((i) => i.status === cfg.key).length;
      const percent =
        totalCount > 0 ? Math.round((count / totalCount) * 100) : 0;
      return { ...cfg, count, percent };
    });
  }, [issues, totalCount]);

  const dominantStatus = useMemo(() => {
    if (statusBreakdown.length === 0) {
      return { label: "To Do", percent: 0 };
    }
    const sorted = [...statusBreakdown].sort((a, b) => b.count - a.count);
    return sorted[0];
  }, [statusBreakdown]);

  const donutSegments = useMemo(() => {
    const radius = 58;
    const circumference = 2 * Math.PI * radius;
    return statusBreakdown.reduce<{
      segments: Array<
        (typeof statusBreakdown)[number] & {
          dashArray: string;
          dashOffset: number;
        }
      >;
      accumulatedPercent: number;
    }>(
      (result, item) => {
        const dashLength =
          totalCount > 0 ? (item.count / totalCount) * circumference : 0;
        const dashOffset =
          -(result.accumulatedPercent / 100) * circumference;
        return {
          accumulatedPercent: result.accumulatedPercent + item.percent,
          segments: [
            ...result.segments,
            { ...item, dashArray: `${dashLength} ${circumference}`, dashOffset },
          ],
        };
      },
      { segments: [], accumulatedPercent: 0 },
    ).segments;
  }, [statusBreakdown, totalCount]);

  const priorityBreakdown = useMemo(() => {
    return PRIORITY_BARS.map((p) => {
      const count = issues.filter((i) => i.priority === p.key).length;
      return { ...p, count };
    });
  }, [issues]);

  const maxPriorityCount = Math.max(
    1,
    ...priorityBreakdown.map((p) => p.count),
  );

  const typesBreakdown = useMemo(() => {
    const taskCount = issues.length;
    const subtaskCount = issues.reduce(
      (sum, i) => sum + i.childIssues.length,
      0,
    );
    const grandTotal = Math.max(1, taskCount + subtaskCount);

    return [
      {
        id: "task",
        label: "Task",
        count: taskCount,
        percent: Math.round((taskCount / grandTotal) * 100),
        barClass: "bg-[#42526E]",
      },
      {
        id: "subtask",
        label: "sub-task",
        count: subtaskCount,
        percent: Math.round((subtaskCount / grandTotal) * 100),
        barClass: "bg-[#6B778C]",
      },
    ];
  }, [issues]);

  const workloadBreakdown = useMemo(() => {
    const unassignedCount = issues.filter((i) => !i.assignee).length;
    const assignedCount = issues.filter((i) => Boolean(i.assignee)).length;
    const baseTotal = Math.max(1, unassignedCount + assignedCount);

    return [
      {
        id: "unassigned",
        name: "Unassigned",
        initials: null,
        count: unassignedCount,
        percent: Math.round((unassignedCount / baseTotal) * 100),
        barClass: "bg-[#42526E]",
      },
      {
        id: "sam-lee",
        name: "Sam Lee",
        initials: "SL",
        count: assignedCount,
        percent: Math.round((assignedCount / baseTotal) * 100),
        barClass: "bg-[#FF991F]",
      },
    ];
  }, [issues]);

  const recentActivities = useMemo(() => {
    const flattened: {
      id: string;
      issueId: string;
      issueKey: string;
      issueTitle: string;
      actorName: string;
      actorInitials: string;
      summary: string;
      timeAgo: string;
      commentText?: string;
    }[] = [];

    filteredIssues.forEach((issue) => {
      issue.activities.forEach((act) => {
        flattened.push({
          id: act.id,
          issueId: issue.id,
          issueKey: issue.key,
          issueTitle: issue.title,
          actorName: act.actorName,
          actorInitials: act.actorInitials,
          summary: act.summary,
          timeAgo: act.timeAgo,
          commentText: act.commentText,
        });
      });
    });

    return flattened.slice(0, 6);
  }, [filteredIssues]);

  const handleShare = () => {
    void navigator.clipboard?.writeText(window.location.href);
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 1600);
  };

  const projectKey =
    projectId === "landing-page" ? "LP" : projectId.slice(0, 3).toUpperCase();

  return (
    <div className="mt-4 flex flex-1 flex-col pb-8">
      <div className="relative flex flex-col items-center pt-1 pb-2 text-center">
        <button
          type="button"
          onClick={handleShare}
          className="flex items-center gap-1.5 rounded-[3px] px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 sm:absolute sm:top-1 sm:right-0"
        >
          <Share2 className="h-3.5 w-3.5" />
          <span>{copiedShare ? "Link copied" : "Share"}</span>
        </button>

        <h2 className="text-xl font-semibold tracking-tight text-slate-900">
          Good morning, Sam Lee ☕
        </h2>
        <p className="mt-1 text-[13px] text-slate-600">
          Here&apos;s where you&apos;ll view a summary of{" "}
          <span className="capitalize">{projectTitle}</span>&apos;s status,
          priorities, workload, and more.
        </p>

        <button
          type="button"
          onClick={() => setProjectDetailOpen((prev) => !prev)}
          className="mt-2.5 inline-flex items-center gap-1 rounded-[3px] px-2 py-0.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100"
        >
          <span>Project detail</span>
          {projectDetailOpen ? (
            <ChevronUp className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          )}
        </button>

        {projectDetailOpen && (
          <div className="mt-2 inline-flex items-center gap-4 rounded-full border border-slate-200/90 bg-[#F7F8F9] px-4 py-1.5 text-left shadow-2xs">
            <div className="flex items-center gap-2">
              <Avatar className="h-7 w-7">
                <AvatarFallback className="bg-[#172B4D] text-[11px] font-semibold text-white">
                  SL
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="text-xs font-semibold text-[#0052CC]">Sam Lee</p>
                <p className="text-[11px] text-slate-500">Project lead</p>
              </div>
            </div>

            <div className="h-6 w-px bg-slate-200" />

            <div>
              <p className="text-[11px] text-slate-500">Project key</p>
              <p className="text-xs font-semibold text-slate-800">
                {projectKey}
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiStats.map((kpi) => (
          <div
            key={kpi.label}
            className="flex items-center gap-3.5 rounded-[8px] border border-slate-200/90 bg-white px-4 py-4 shadow-2xs transition-all hover:border-slate-300"
          >
            <span
              className={cn(
                "flex h-11 w-11 shrink-0 items-center justify-center rounded-full",
                kpi.circleClass,
              )}
            >
              {kpi.icon === "check" && (
                <Check className="h-5 w-5 stroke-[2.5]" />
              )}
              {kpi.icon === "pencil" && <Pencil className="h-4 w-4" />}
              {kpi.icon === "plus" && <Plus className="h-5 w-5" />}
              {kpi.icon === "calendar" && <CalendarDays className="h-5 w-5" />}
            </span>

            <div>
              <p className="text-[15px] font-semibold text-slate-900">
                <span className={kpi.valueClass}>{kpi.value}</span>{" "}
                <span>{kpi.label}</span>
              </p>
              <p className="text-xs text-slate-500">in the last 7 days</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="flex flex-col justify-between rounded-[8px] border border-slate-200/90 bg-white p-5 shadow-2xs">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                Status overview
              </h3>
              <p className="mt-0.5 text-xs text-slate-600">
                Get a snapshot of the status of your items.{" "}
                <button
                  type="button"
                  onClick={() => onSwitchTab("List")}
                  className="font-medium text-[#0052CC] hover:underline"
                >
                  View all items
                </button>
              </p>
            </div>

            {selectedStatusFilter && (
              <button
                type="button"
                onClick={() => setSelectedStatusFilter(null)}
                className="rounded-[3px] bg-[#E9F2FF] px-2 py-0.5 text-[11px] font-medium text-[#0052CC]"
              >
                Clear filter ({selectedStatusFilter})
              </button>
            )}
          </div>

          <div className="mt-6 flex flex-col items-center justify-between gap-6 sm:flex-row">
            <div className="relative flex h-40 w-40 shrink-0 items-center justify-center">
              <svg
                viewBox="0 0 150 150"
                className="h-full w-full -rotate-90"
                aria-label="Status overview donut chart"
              >
                <circle
                  cx="75"
                  cy="75"
                  r="58"
                  fill="none"
                  stroke="#F1F2F4"
                  strokeWidth="22"
                />
                {donutSegments.map((seg) => (
                  <circle
                    key={seg.key}
                    cx="75"
                    cy="75"
                    r="58"
                    fill="none"
                    stroke={seg.strokeColor}
                    strokeWidth="22"
                    strokeDasharray={seg.dashArray}
                    strokeDashoffset={seg.dashOffset}
                    className="transition-all duration-300"
                  />
                ))}
              </svg>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-lg font-bold text-slate-900">
                  {dominantStatus.percent}%
                </span>
                <span className="text-[11px] font-medium text-slate-500">
                  {dominantStatus.label}
                </span>
              </div>
            </div>

            <div className="w-full max-w-[230px] space-y-2.5 text-xs">
              {statusBreakdown.map((item) => {
                const isSelected = selectedStatusFilter === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() =>
                      setSelectedStatusFilter((prev) =>
                        prev === item.key ? null : item.key,
                      )
                    }
                    className={cn(
                      "flex w-full items-center justify-between rounded-[4px] px-1.5 py-1 transition-colors",
                      isSelected ? "bg-[#E9F2FF]" : "hover:bg-slate-50",
                    )}
                  >
                    <span className="flex items-center gap-2.5 font-medium text-slate-700">
                      <span
                        className={cn("h-3 w-3 rounded-[2px]", item.dotClass)}
                      />
                      <span>{item.label}</span>
                    </span>
                    <span className="font-semibold text-[#0052CC]">
                      {item.count}
                    </span>
                  </button>
                );
              })}

              <div className="flex items-center justify-between border-t border-slate-100 pt-2 px-1.5 font-semibold text-slate-900">
                <span>Total</span>
                <span className="text-[#0052CC]">{totalCount}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col rounded-[8px] border border-slate-200/90 bg-white p-5 shadow-2xs">
          <h3 className="text-base font-semibold text-slate-900">
            Recent activity
          </h3>
          <p className="mt-0.5 text-xs text-slate-600">
            Stay up to date with what&apos;s happening across the project.
          </p>

          <p className="mt-4 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
            TODAY
          </p>

          <div className="mt-2.5 space-y-3.5">
            {recentActivities.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-500">
                No recent activity yet. Create or update an item to see updates
                here.
              </p>
            ) : (
              recentActivities.map((act) => (
                <div key={act.id} className="flex items-start gap-3">
                  <Avatar className="mt-0.5 h-7 w-7 shrink-0">
                    <AvatarFallback className="bg-[#172B4D] text-[10px] font-semibold text-white">
                      {act.actorInitials}
                    </AvatarFallback>
                  </Avatar>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5 text-[13px]">
                      <span className="font-semibold text-slate-900">
                        {act.actorName}
                      </span>
                      <span className="text-slate-700">{act.summary}</span>
                      <button
                        type="button"
                        onClick={() => onSelectIssue(act.issueId)}
                        className="inline-flex items-center gap-1 rounded px-1 py-0.5 text-xs font-medium text-[#0052CC] hover:bg-blue-50"
                      >
                        <span className="flex h-3.5 w-3.5 items-center justify-center rounded-[2px] bg-[#4C9AFF] text-white">
                          <CheckSquare className="h-2.5 w-2.5" />
                        </span>
                        <span>
                          {act.issueKey}-{act.issueTitle}
                        </span>
                      </button>
                    </div>

                    <p className="mt-0.5 text-[11px] text-slate-500">
                      {act.timeAgo}
                    </p>

                    {act.commentText && (
                      <div className="mt-2 rounded-[6px] border border-slate-200/90 bg-white px-3 py-2 text-xs text-slate-700 shadow-2xs">
                        {act.commentText}{" "}
                        <span className="font-medium text-[#0052CC]">
                          Sam Lee
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="flex flex-col justify-between rounded-[8px] border border-slate-200/90 bg-white p-5 shadow-2xs">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Priority breakdown
            </h3>
            <p className="mt-0.5 text-xs text-slate-600">
              Get a holistic view of how work is being prioritized.{" "}
              <button
                type="button"
                onClick={() => onSwitchTab("List")}
                className="font-medium text-[#0052CC] hover:underline"
              >
                See what your team&apos;s been focusing on
              </button>
            </p>
          </div>

          <div className="mt-6">
            <div className="flex h-44 items-end justify-between gap-4 border-b border-slate-200 px-6 pt-4">
              {priorityBreakdown.map((item) => {
                const heightPercent = Math.round(
                  (item.count / maxPriorityCount) * 85,
                );
                return (
                  <div
                    key={item.key}
                    className="flex h-full flex-1 flex-col items-center justify-end"
                  >
                    <span className="mb-1 text-[11px] font-semibold text-slate-600">
                      {item.count}
                    </span>
                    <div
                      style={{ height: `${Math.max(8, heightPercent)}%` }}
                      className={cn(
                        "w-10 rounded-t-[2px] transition-all duration-300",
                        item.barClass,
                      )}
                    />
                  </div>
                );
              })}
            </div>

            <div className="mt-2.5 flex items-center justify-between gap-4 px-6 text-xs">
              {priorityBreakdown.map((item) => (
                <div
                  key={item.key}
                  className="flex flex-1 flex-col items-center gap-1 font-medium text-[#0052CC]"
                >
                  {item.icon === "up-red" && (
                    <ArrowUp className="h-3.5 w-3.5 text-[#DE350B]" />
                  )}
                  {item.icon === "up-orange" && (
                    <ArrowUp className="h-3.5 w-3.5 text-[#FF7452]" />
                  )}
                  {item.icon === "equal" && (
                    <Equal className="h-3.5 w-3.5 text-[#FFAB00]" />
                  )}
                  {item.icon === "down-blue" && (
                    <ArrowDown className="h-3.5 w-3.5 text-[#4C9AFF]" />
                  )}
                  <span>{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-[8px] border border-slate-200/90 bg-white p-5 shadow-2xs">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Types of work
            </h3>
            <p className="mt-0.5 text-xs text-slate-600">
              Get a breakdown of items by their types.{" "}
              <button
                type="button"
                onClick={() => onSwitchTab("List")}
                className="font-medium text-[#0052CC] hover:underline"
              >
                View all items
              </button>
            </p>

            <div className="mt-5">
              <div className="grid grid-cols-12 items-center text-xs font-medium text-slate-500">
                <span className="col-span-4">Type</span>
                <span className="col-span-6">Distribution</span>
                <span className="col-span-2 text-right">Count</span>
              </div>

              <div className="mt-3 space-y-3.5 text-xs">
                {typesBreakdown.map((t) => (
                  <div
                    key={t.id}
                    className="grid grid-cols-12 items-center gap-2"
                  >
                    <div className="col-span-4 flex items-center gap-2 font-medium text-slate-800">
                      <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-[2px] bg-[#4C9AFF] text-white">
                        <CheckSquare className="h-3 w-3" />
                      </span>
                      <span className="truncate">{t.label}</span>
                    </div>

                    <div className="col-span-6 flex items-center gap-2.5">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
                        <div
                          style={{ width: `${t.percent}%` }}
                          className={cn("h-full rounded-full", t.barClass)}
                        />
                      </div>
                      <span className="w-8 text-right text-slate-600">
                        {t.percent}%
                      </span>
                    </div>

                    <div className="col-span-2 text-right font-semibold text-[#0052CC]">
                      {t.count}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-6 pt-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={onQuickCreate}
              className="h-8 gap-1.5 rounded-[3px] bg-[#F1F2F4] px-3 text-xs font-medium text-slate-700 hover:bg-slate-200/80"
            >
              <Settings className="h-3.5 w-3.5 text-slate-600" />
              <span>Manage types</span>
            </Button>
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="flex flex-col justify-between rounded-[8px] border border-slate-200/90 bg-white p-5 shadow-2xs">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Team workload
            </h3>
            <p className="mt-0.5 text-xs text-slate-600">
              Oversee the capacity of your team.{" "}
              <button
                type="button"
                onClick={() => onSwitchTab("Board")}
                className="font-medium text-[#0052CC] hover:underline"
              >
                Re-assign tasks across your team
              </button>
            </p>

            <div className="mt-5">
              <div className="grid grid-cols-12 items-center text-xs font-medium text-slate-500">
                <span className="col-span-4">Assignee</span>
                <span className="col-span-6">Distribution</span>
                <span className="col-span-2 text-right">Count</span>
              </div>

              <div className="mt-3 space-y-3.5 text-xs">
                {workloadBreakdown.map((w) => (
                  <div
                    key={w.id}
                    className="grid grid-cols-12 items-center gap-2"
                  >
                    <div className="col-span-4 flex items-center gap-2 font-medium text-slate-800">
                      {w.initials ? (
                        <Avatar className="h-6 w-6">
                          <AvatarFallback className="bg-[#172B4D] text-[10px] font-semibold text-white">
                            {w.initials}
                          </AvatarFallback>
                        </Avatar>
                      ) : (
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-200 text-[10px] font-bold text-slate-600">
                          ?
                        </span>
                      )}
                      <span className="truncate">{w.name}</span>
                    </div>

                    <div className="col-span-6 flex items-center gap-2.5">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
                        <div
                          style={{ width: `${w.percent}%` }}
                          className={cn("h-full rounded-full", w.barClass)}
                        />
                      </div>
                      <span className="w-8 text-right text-slate-600">
                        {w.percent}%
                      </span>
                    </div>

                    <div className="col-span-2 text-right font-semibold text-[#0052CC]">
                      {w.count}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-6 pt-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                const firstUnassigned = issues.find((i) => !i.assignee);
                if (firstUnassigned && onAssignMe) {
                  onAssignMe(firstUnassigned.id);
                }
              }}
              className="h-8 gap-1.5 rounded-[3px] px-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              <UserPlus className="h-3.5 w-3.5 text-slate-600" />
              <span>Invite teammate</span>
            </Button>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-[8px] border border-slate-200/90 bg-white p-5 shadow-2xs">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Related projects
            </h3>
            <p className="mt-0.5 text-xs text-slate-600">
              Use projects to manage all your work in one place and stay aligned
              with stakeholders.
            </p>
          </div>

          <div className="my-5 flex flex-col items-center justify-center">
            <div className="flex h-28 w-28 items-center justify-center rounded-full bg-blue-50 text-[#0052CC]">
              <Globe className="h-12 w-12 stroke-[1.5]" />
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
              <Link
                href="/onboarding"
                className={cn(
                  buttonVariants({ size: "sm" }),
                  "h-8 rounded-[3px] bg-[#0052CC] px-3.5 text-xs font-semibold text-white hover:bg-[#0747A6]",
                )}
              >
                Create a project
              </Link>
              <Link
                href="/projects"
                className={cn(
                  buttonVariants({ variant: "secondary", size: "sm" }),
                  "h-8 rounded-[3px] bg-[#F1F2F4] px-3.5 text-xs font-medium text-slate-700 hover:bg-slate-200/80",
                )}
              >
                View all projects
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
