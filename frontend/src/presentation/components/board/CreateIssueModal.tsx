"use client";

import React, { useEffect, useMemo, useState } from "react";
import { format } from "date-fns";
import {
  CheckSquare,
  Bookmark,
  Bug,
  CalendarDays,
  Clock,
  ArrowUp,
  ArrowDown,
  Equal,
  ChevronsUp,
  ChevronDown,
  X,
  Check,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { WorkItemStatus } from "@/domain/board/work-item";
import {
  IssueDetailData,
  IssuePriorityOption,
  IssueStatusOption,
} from "@/presentation/components/board/IssueDetailModal";
import { cn } from "@/lib/utils";

export interface ProjectOptionItem {
  id: string;
  name: string;
  key?: string;
}

export type IssueTypeOption = "Task" | "Story" | "Bug";

interface CreateIssueModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId: string;
  projectTitle: string;
  projects?: ProjectOptionItem[];
  defaultStatus?: WorkItemStatus;
  issueNumber: number;
  onCreated: (
    workItemStatus: WorkItemStatus,
    detail: IssueDetailData,
    targetProjectId?: string,
  ) => void;
}

interface AssigneeOption {
  value: string | null;
  label: string;
  initials: string;
  bgClass: string;
}

const ASSIGNEE_OPTIONS: AssigneeOption[] = [
  {
    value: "Sam Lee",
    label: "Sam Lee",
    initials: "SL",
    bgClass: "bg-[#172B4D] text-white",
  },
  {
    value: "Hoang Pham",
    label: "Hoang Pham",
    initials: "HP",
    bgClass: "bg-[#0052CC] text-white",
  },
  {
    value: "Minh Tran",
    label: "Minh Tran",
    initials: "MT",
    bgClass: "bg-[#00875A] text-white",
  },
  {
    value: null,
    label: "Unassigned",
    initials: "?",
    bgClass: "bg-slate-200 text-slate-600",
  },
];

const ISSUE_TYPE_CONFIG: Record<
  IssueTypeOption,
  { label: string; badgeClass: string; icon: React.ElementType }
> = {
  Task: {
    label: "Task",
    badgeClass: "bg-[#4C9AFF] text-white",
    icon: CheckSquare,
  },
  Story: {
    label: "Story",
    badgeClass: "bg-[#36B37E] text-white",
    icon: Bookmark,
  },
  Bug: {
    label: "Bug",
    badgeClass: "bg-[#DE350B] text-white",
    icon: Bug,
  },
};

const STATUS_CONFIG: Record<
  IssueStatusOption,
  { label: string; triggerClass: string; badgeClass: string }
> = {
  "TO DO": {
    label: "TO DO",
    triggerClass: "bg-[#F1F2F4] text-[#42526E] hover:bg-slate-200/80",
    badgeClass: "bg-[#EBECF0] text-[#42526E]",
  },
  CONCEPTING: {
    label: "CONCEPTING",
    triggerClass: "bg-[#E9F2FF] text-[#0052CC] hover:bg-blue-100",
    badgeClass: "bg-[#E9F2FF] text-[#0052CC]",
  },
  DESIGN: {
    label: "DESIGN",
    triggerClass: "bg-[#EAE6FF] text-[#5243AA] hover:bg-purple-100",
    badgeClass: "bg-[#EAE6FF] text-[#5243AA]",
  },
  DONE: {
    label: "DONE",
    triggerClass: "bg-emerald-50 text-emerald-700 hover:bg-emerald-100",
    badgeClass: "bg-emerald-100 text-emerald-700",
  },
};

const PRIORITY_CONFIG: Record<
  IssuePriorityOption,
  { label: string; icon: React.ElementType; iconClass: string }
> = {
  Highest: {
    label: "Highest",
    icon: ChevronsUp,
    iconClass: "text-[#DE350B]",
  },
  High: {
    label: "High",
    icon: ArrowUp,
    iconClass: "text-[#FF7452]",
  },
  Medium: {
    label: "Medium",
    icon: Equal,
    iconClass: "text-[#FFAB00]",
  },
  Low: {
    label: "Low",
    icon: ArrowDown,
    iconClass: "text-[#4C9AFF]",
  },
};

const TRIGGER_BASE_CLASS =
  "flex h-9 w-full shrink-0 items-center justify-between gap-2 overflow-hidden rounded-[3px] border border-slate-300 bg-white px-3 text-[13px] leading-none text-slate-800 transition-colors hover:bg-slate-50 focus:outline-none focus-visible:border-[#2684FF] data-[state=open]:border-[#2684FF]";

function IssueTypeIcon({ type }: { type: IssueTypeOption }) {
  const cfg = ISSUE_TYPE_CONFIG[type];
  const Icon = cfg.icon;
  return (
    <span
      className={cn(
        "flex h-4 w-4 shrink-0 items-center justify-center rounded-[2px]",
        cfg.badgeClass,
      )}
    >
      <Icon className="h-2.5 w-2.5 stroke-[2.5]" />
    </span>
  );
}

function PriorityIcon({ priority }: { priority: IssuePriorityOption }) {
  const cfg = PRIORITY_CONFIG[priority];
  const Icon = cfg.icon;
  return (
    <Icon className={cn("h-3.5 w-3.5 shrink-0 stroke-[2.25]", cfg.iconClass)} />
  );
}

function mapWorkStatusToModal(status: WorkItemStatus): IssueStatusOption {
  if (status === "TODO") return "TO DO";
  return status;
}

function mapModalStatusToWork(status: IssueStatusOption): WorkItemStatus {
  if (status === "TO DO" || status === "DONE") return "TODO";
  return status;
}

function combineDateAndTime(
  date: Date | undefined,
  timeStr: string,
): Date | undefined {
  if (!date) return undefined;
  const [hhRaw, mmRaw] = timeStr.split(":");
  const hours = Number.isFinite(Number(hhRaw))
    ? Math.min(23, Math.max(0, Number(hhRaw)))
    : 9;
  const minutes = Number.isFinite(Number(mmRaw))
    ? Math.min(59, Math.max(0, Number(mmRaw)))
    : 0;
  const next = new Date(date);
  next.setHours(hours, minutes, 0, 0);
  return next;
}

function formatDateTimeDisplay(
  date: Date | undefined,
  timeStr: string,
): string | null {
  if (!date) return null;
  const merged = combineDateAndTime(date, timeStr) ?? date;
  return `${format(merged, "dd MMM, yyyy")} · ${timeStr}`;
}

interface DateTimeFieldProps {
  label: string;
  placeholder: string;
  date: Date | undefined;
  time: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDateChange: (date: Date | undefined) => void;
  onTimeChange: (time: string) => void;
}

function DateTimePickerField({
  label,
  placeholder,
  date,
  time,
  open,
  onOpenChange,
  onDateChange,
  onTimeChange,
}: DateTimeFieldProps) {
  const displayValue = formatDateTimeDisplay(date, time);

  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-bold tracking-wide text-slate-600 uppercase">
        {label}
      </label>
      <Popover open={open} onOpenChange={onOpenChange}>
        <PopoverTrigger asChild>
          <button type="button" className={TRIGGER_BASE_CLASS}>
            <span className="flex min-w-0 items-center gap-2">
              <CalendarDays className="h-3.5 w-3.5 shrink-0 text-slate-500" />
              <span
                className={cn(
                  "truncate",
                  displayValue ? "text-slate-800" : "text-slate-400",
                )}
              >
                {displayValue ?? placeholder}
              </span>
            </span>
            {date && (
              <span
                role="button"
                tabIndex={0}
                aria-label={`Clear ${label}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onDateChange(undefined);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.stopPropagation();
                    onDateChange(undefined);
                  }
                }}
                className="flex h-4 w-4 shrink-0 items-center justify-center rounded text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-3 w-3" />
              </span>
            )}
          </button>
        </PopoverTrigger>
        <PopoverContent
          align="start"
          sideOffset={4}
          className="w-auto rounded-[6px] border-slate-200 p-0 shadow-lg"
        >
          <Calendar
            mode="single"
            selected={date}
            onSelect={(nextDate) => {
              onDateChange(nextDate ?? new Date());
            }}
          />

          <div className="flex items-center justify-between gap-2 border-t border-slate-200 bg-[#FAFBFC] px-3 py-2">
            <div className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-slate-500" />
              <Input
                type="time"
                value={time}
                onChange={(e) => onTimeChange(e.target.value || "09:00")}
                className="h-7 w-28 rounded-[3px] border-slate-300 bg-white px-2 text-xs"
              />
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  const now = new Date();
                  onDateChange(now);
                  onTimeChange(format(now, "HH:mm"));
                }}
                className="rounded-[3px] px-2 py-1 text-[11px] font-medium text-[#0052CC] hover:bg-blue-50"
              >
                Now
              </button>
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                className="rounded-[3px] bg-[#0052CC] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#0747A6]"
              >
                Done
              </button>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}

export function CreateIssueModal({
  open,
  onOpenChange,
  projectId,
  projectTitle,
  projects,
  defaultStatus = "TODO",
  issueNumber,
  onCreated,
}: CreateIssueModalProps) {
  const projectList = useMemo<ProjectOptionItem[]>(() => {
    if (projects && projects.length > 0) {
      return projects;
    }
    return [{ id: projectId, name: projectTitle || projectId }];
  }, [projects, projectId, projectTitle]);

  const [selectedProjectId, setSelectedProjectId] = useState<string>(projectId);
  const [issueType, setIssueType] = useState<IssueTypeOption>("Task");
  const [status, setStatus] = useState<IssueStatusOption>(
    mapWorkStatusToModal(defaultStatus),
  );
  const [summary, setSummary] = useState("");
  const [description, setDescription] = useState("");
  const [assignee, setAssignee] = useState<string | null>("Sam Lee");
  const [priority, setPriority] = useState<IssuePriorityOption>("Highest");

  const [startDate, setStartDate] = useState<Date | undefined>(undefined);
  const [startTime, setStartTime] = useState("09:00");
  const [dueDate, setDueDate] = useState<Date | undefined>(
    () => new Date(2025, 9, 25),
  );
  const [dueTime, setDueTime] = useState("17:00");

  const [startPickerOpen, setStartPickerOpen] = useState(false);
  const [duePickerOpen, setDuePickerOpen] = useState(false);
  const [createAnother, setCreateAnother] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;

    let active = true;
    void Promise.resolve().then(() => {
      if (!active) return;
      setSelectedProjectId(projectId);
      setStatus(mapWorkStatusToModal(defaultStatus));
      setSummary("");
      setDescription("");
      setStartDate(undefined);
      setStartTime("09:00");
      setDueDate(new Date(2025, 9, 25));
      setDueTime("17:00");
      setErrorMsg(null);
    });

    return () => {
      active = false;
    };
  }, [open, projectId, defaultStatus]);

  const activeProject = useMemo(
    () =>
      projectList.find((p) => p.id === selectedProjectId) ?? {
        id: selectedProjectId,
        name: projectTitle || selectedProjectId,
      },
    [projectList, selectedProjectId, projectTitle],
  );

  const selectedAssigneeObj = useMemo(
    () =>
      ASSIGNEE_OPTIONS.find((opt) => opt.value === assignee) ??
      ASSIGNEE_OPTIONS[ASSIGNEE_OPTIONS.length - 1],
    [assignee],
  );

  const submitIssue = () => {
    const trimmed = summary.trim();
    if (!trimmed) {
      setErrorMsg("Summary is required.");
      return;
    }

    const prefix = (activeProject.key || "LP").toUpperCase();
    const id = `item-${crypto.randomUUID()}`;
    const formattedStart = formatDateTimeDisplay(startDate, startTime);
    const formattedDue = formatDateTimeDisplay(dueDate, dueTime);

    const detail: IssueDetailData = {
      id,
      key: `${prefix}-${issueNumber}`,
      title: trimmed,
      description: description.trim(),
      status,
      assignee,
      reporter: "Sam Lee",
      priority,
      labels: [issueType.toLowerCase()],
      dueDate: formattedDue,
      timeTracking: {
        loggedText: "",
        remainingText: "",
        progressPercent: 0,
        includeChildIssues: true,
      },
      startDate: formattedStart,
      category: null,
      team: null,
      createdAgo: "Just now",
      updatedAgo: "Just now",
      watchers: 1,
      likes: 0,
      childIssues: [],
      linkedIssues: [],
      activities: [
        {
          id: `act-${crypto.randomUUID()}`,
          type: "history",
          actorName: "Sam Lee",
          actorInitials: "SL",
          actorBg: "bg-slate-900",
          timeAgo: "Just now",
          summary: `created the ${issueType}`,
        },
      ],
    };

    onCreated(mapModalStatusToWork(status), detail, activeProject.id);

    if (createAnother) {
      setSummary("");
      setDescription("");
      setErrorMsg(null);
    } else {
      onOpenChange(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitIssue();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        onKeyDown={(e) => {
          if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
            e.preventDefault();
            submitIssue();
          }
        }}
        className="flex max-h-[90vh] max-w-[95vw] min-w-[720px] flex-col overflow-hidden rounded-[8px] border border-slate-200 bg-white p-0 shadow-2xl"
      >
        <DialogHeader className="flex shrink-0 flex-row items-center justify-between border-b border-slate-200 px-6 py-4 text-left">
          <DialogTitle className="text-lg font-semibold text-slate-900">
            Create issue
          </DialogTitle>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => onOpenChange(false)}
            className="h-8 w-8 shrink-0 rounded-[3px] text-slate-500 hover:bg-slate-100"
          >
            <X className="h-4 w-4" />
          </Button>
        </DialogHeader>

        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col overflow-y-auto px-6 py-5"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold tracking-wide text-slate-600 uppercase">
                Project <span className="text-rose-600">*</span>
              </label>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className={cn(TRIGGER_BASE_CLASS, "font-medium")}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span className="truncate capitalize">
                        {activeProject.name}
                      </span>
                      {activeProject.key && (
                        <span className="shrink-0 rounded-[2px] bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600 uppercase">
                          {activeProject.key}
                        </span>
                      )}
                    </span>
                    <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="start"
                  sideOffset={4}
                  className="w-[var(--radix-dropdown-menu-trigger-width)] min-w-[220px] rounded-[4px] border-slate-200 p-1 shadow-md"
                >
                  {projectList.map((proj) => {
                    const isSelected = proj.id === activeProject.id;
                    return (
                      <DropdownMenuItem
                        key={proj.id}
                        onClick={() => setSelectedProjectId(proj.id)}
                        className={cn(
                          "flex cursor-pointer items-center justify-between rounded-[3px] px-2.5 py-1.5 text-[13px]",
                          isSelected &&
                            "bg-[#E9F2FF] font-semibold text-[#0052CC]",
                        )}
                      >
                        <span className="truncate capitalize">{proj.name}</span>
                        {isSelected && (
                          <Check className="h-3.5 w-3.5 shrink-0" />
                        )}
                      </DropdownMenuItem>
                    );
                  })}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold tracking-wide text-slate-600 uppercase">
                Issue Type <span className="text-rose-600">*</span>
              </label>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className={cn(TRIGGER_BASE_CLASS, "font-medium")}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <IssueTypeIcon type={issueType} />
                      <span className="truncate">
                        {ISSUE_TYPE_CONFIG[issueType].label}
                      </span>
                    </span>
                    <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="start"
                  sideOffset={4}
                  className="w-[var(--radix-dropdown-menu-trigger-width)] min-w-[180px] rounded-[4px] border-slate-200 p-1 shadow-md"
                >
                  {(["Task", "Story", "Bug"] as IssueTypeOption[]).map(
                    (type) => {
                      const isSelected = issueType === type;
                      return (
                        <DropdownMenuItem
                          key={type}
                          onClick={() => setIssueType(type)}
                          className={cn(
                            "flex cursor-pointer items-center justify-between rounded-[3px] px-2.5 py-1.5 text-[13px]",
                            isSelected &&
                              "bg-[#E9F2FF] font-medium text-[#0052CC]",
                          )}
                        >
                          <span className="flex items-center gap-2">
                            <IssueTypeIcon type={type} />
                            <span>{ISSUE_TYPE_CONFIG[type].label}</span>
                          </span>
                          {isSelected && (
                            <Check className="h-3.5 w-3.5 shrink-0" />
                          )}
                        </DropdownMenuItem>
                      );
                    },
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className={cn(
                    "inline-flex h-7 shrink-0 items-center gap-1.5 rounded-[3px] px-2.5 text-[11px] font-bold tracking-wide uppercase transition-colors focus:outline-none",
                    STATUS_CONFIG[status].triggerClass,
                  )}
                >
                  <span>{STATUS_CONFIG[status].label}</span>
                  <ChevronDown className="h-3 w-3 shrink-0" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="start"
                sideOffset={4}
                className="min-w-[170px] rounded-[4px] border-slate-200 p-1 shadow-md"
              >
                {(
                  [
                    "TO DO",
                    "CONCEPTING",
                    "DESIGN",
                    "DONE",
                  ] as IssueStatusOption[]
                ).map((st) => {
                  const isSelected = status === st;
                  return (
                    <DropdownMenuItem
                      key={st}
                      onClick={() => setStatus(st)}
                      className={cn(
                        "flex cursor-pointer items-center justify-between rounded-[3px] px-2 py-1.5",
                        isSelected && "bg-slate-100",
                      )}
                    >
                      <span
                        className={cn(
                          "inline-flex items-center rounded-[3px] px-1.5 py-0.5 text-[11px] font-bold tracking-wide uppercase",
                          STATUS_CONFIG[st].badgeClass,
                        )}
                      >
                        {STATUS_CONFIG[st].label}
                      </span>
                      {isSelected && (
                        <Check className="h-3.5 w-3.5 shrink-0 text-[#0052CC]" />
                      )}
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div className="mt-4 space-y-1.5">
            <label className="block text-xs font-bold tracking-wide text-slate-600 uppercase">
              Summary <span className="text-rose-600">*</span>
            </label>
            <Input
              autoFocus
              value={summary}
              onChange={(e) => {
                setSummary(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              placeholder="e.g. Creating wireframe"
              className="h-9 rounded-[3px] border-slate-300 text-[13px] focus-visible:border-[#2684FF] focus-visible:ring-2 focus-visible:ring-[#2684FF]/20"
            />
            {errorMsg && (
              <p className="text-xs font-medium text-rose-600">{errorMsg}</p>
            )}
          </div>

          <div className="mt-4 space-y-1.5">
            <label className="block text-xs font-bold tracking-wide text-slate-600 uppercase">
              Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add a description..."
              className="w-full rounded-[3px] border border-slate-300 bg-white p-2.5 text-[13px] text-slate-800 focus:border-[#2684FF] focus:ring-2 focus:ring-[#2684FF]/20 focus:outline-none"
            />
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold tracking-wide text-slate-600 uppercase">
                Assignee
              </label>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button type="button" className={TRIGGER_BASE_CLASS}>
                    <span className="flex min-w-0 items-center gap-2">
                      <Avatar className="h-5 w-5 shrink-0">
                        <AvatarFallback
                          className={cn(
                            "text-[9px] font-semibold",
                            selectedAssigneeObj.bgClass,
                          )}
                        >
                          {selectedAssigneeObj.initials}
                        </AvatarFallback>
                      </Avatar>
                      <span className="truncate">
                        {selectedAssigneeObj.label}
                      </span>
                    </span>
                    <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="start"
                  sideOffset={4}
                  className="w-[var(--radix-dropdown-menu-trigger-width)] min-w-[200px] rounded-[4px] border-slate-200 p-1 shadow-md"
                >
                  {ASSIGNEE_OPTIONS.map((opt) => {
                    const isSelected = opt.value === assignee;
                    return (
                      <DropdownMenuItem
                        key={opt.label}
                        onClick={() => setAssignee(opt.value)}
                        className={cn(
                          "flex cursor-pointer items-center justify-between rounded-[3px] px-2.5 py-1.5 text-[13px]",
                          isSelected &&
                            "bg-[#E9F2FF] font-medium text-[#0052CC]",
                        )}
                      >
                        <span className="flex items-center gap-2">
                          <Avatar className="h-5 w-5 shrink-0">
                            <AvatarFallback
                              className={cn(
                                "text-[9px] font-semibold",
                                opt.bgClass,
                              )}
                            >
                              {opt.initials}
                            </AvatarFallback>
                          </Avatar>
                          <span>{opt.label}</span>
                        </span>
                        {isSelected && (
                          <Check className="h-3.5 w-3.5 shrink-0" />
                        )}
                      </DropdownMenuItem>
                    );
                  })}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold tracking-wide text-slate-600 uppercase">
                Priority
              </label>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className={cn(TRIGGER_BASE_CLASS, "font-medium")}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <PriorityIcon priority={priority} />
                      <span className="truncate">
                        {PRIORITY_CONFIG[priority].label}
                      </span>
                    </span>
                    <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="start"
                  sideOffset={4}
                  className="w-[var(--radix-dropdown-menu-trigger-width)] min-w-[180px] rounded-[4px] border-slate-200 p-1 shadow-md"
                >
                  {(
                    [
                      "Highest",
                      "High",
                      "Medium",
                      "Low",
                    ] as IssuePriorityOption[]
                  ).map((pr) => {
                    const isSelected = priority === pr;
                    return (
                      <DropdownMenuItem
                        key={pr}
                        onClick={() => setPriority(pr)}
                        className={cn(
                          "flex cursor-pointer items-center justify-between rounded-[3px] px-2.5 py-1.5 text-[13px]",
                          isSelected &&
                            "bg-[#E9F2FF] font-medium text-[#0052CC]",
                        )}
                      >
                        <span className="flex items-center gap-2">
                          <PriorityIcon priority={pr} />
                          <span>{PRIORITY_CONFIG[pr].label}</span>
                        </span>
                        {isSelected && (
                          <Check className="h-3.5 w-3.5 shrink-0" />
                        )}
                      </DropdownMenuItem>
                    );
                  })}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <DateTimePickerField
              label="Start date & time"
              placeholder="Select start date & time"
              date={startDate}
              time={startTime}
              open={startPickerOpen}
              onOpenChange={setStartPickerOpen}
              onDateChange={setStartDate}
              onTimeChange={setStartTime}
            />

            <DateTimePickerField
              label="Due date & time"
              placeholder="Select due date & time"
              date={dueDate}
              time={dueTime}
              open={duePickerOpen}
              onOpenChange={setDuePickerOpen}
              onDateChange={setDueDate}
              onTimeChange={setDueTime}
            />
          </div>

          <DialogFooter className="mt-6 flex-row items-center justify-between border-t border-slate-200 pt-4 sm:justify-between">
            <button
              type="button"
              onClick={() => setCreateAnother((prev) => !prev)}
              className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 hover:text-slate-900"
            >
              <span
                className={cn(
                  "flex h-4 w-4 items-center justify-center rounded-[3px] border transition-colors",
                  createAnother
                    ? "border-[#0052CC] bg-[#0052CC] text-white"
                    : "border-slate-300 bg-white",
                )}
              >
                {createAnother && <Check className="h-3 w-3 stroke-[3]" />}
              </span>
              <span>Create another</span>
            </button>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => onOpenChange(false)}
                className="h-8 rounded-[3px] px-3 text-[13px] font-medium text-slate-700"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="h-8 rounded-[3px] bg-[#0052CC] px-4 text-[13px] font-semibold text-white hover:bg-[#0747A6]"
              >
                Create
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
