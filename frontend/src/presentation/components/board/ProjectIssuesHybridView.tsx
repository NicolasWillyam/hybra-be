"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  CheckSquare,
  Eye,
  ThumbsUp,
  Share2,
  MoreHorizontal,
  Paperclip,
  GitBranch,
  Link2,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  RotateCw,
  Upload,
  FileText,
  Image as ImageIcon,
  Trash2,
  Plus,
  Zap,
  Pin,
  Settings,
  ArrowRight,
  Equal,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  IssueDetailData,
  IssueStatusOption,
} from "@/presentation/components/board/IssueDetailModal";
import { cn } from "@/lib/utils";

export interface HybridAttachment {
  id: string;
  fileName: string;
  sizeLabel: string;
  kind: "image" | "document";
  issueKey: string;
  previewUrl?: string;
}

interface ProjectIssuesHybridViewProps {
  projectTitle: string;
  issues: IssueDetailData[];
  searchQuery?: string;
  onUpdateIssue: (updated: IssueDetailData) => void;
  onQuickCreate: () => void;
}

const STATUS_BADGE: Record<IssueStatusOption, string> = {
  "TO DO": "bg-[#EBECF0] text-[#42526E]",
  CONCEPTING: "bg-[#E9F2FF] text-[#0052CC]",
  DESIGN: "bg-[#E9F2FF] text-[#0052CC]",
  DONE: "bg-emerald-100 text-emerald-700",
};

const INITIAL_ATTACHMENTS: Record<string, HybridAttachment[]> = {
  "lp-1": [
    {
      id: "att-cover-2",
      fileName: "Cover Image New 2.jpeg",
      sizeLabel: "1.8 MB",
      kind: "image",
      issueKey: "LP-2",
    },
  ],
};

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function ProjectIssuesHybridView({
  projectTitle,
  issues,
  searchQuery = "",
  onUpdateIssue,
  onQuickCreate,
}: ProjectIssuesHybridViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const filteredIssues = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return issues;
    return issues.filter(
      (i) =>
        i.title.toLowerCase().includes(q) || i.key.toLowerCase().includes(q),
    );
  }, [issues, searchQuery]);

  const [selectedId, setSelectedId] = useState<string>(
    () => filteredIssues[0]?.id ?? "",
  );
  const [sortOrder, setSortOrder] = useState<"Updated" | "Key">("Updated");
  const [activityFilter, setActivityFilter] = useState<
    "All" | "Comments" | "Work log" | "History"
  >("All");
  const [commentText, setCommentText] = useState("");
  const [detailsExpanded, setDetailsExpanded] = useState(true);
  const [peopleExpanded, setPeopleExpanded] = useState(true);
  const [timeTrackingExpanded, setTimeTrackingExpanded] = useState(true);
  const [showEmptyFields, setShowEmptyFields] = useState(false);

  const [attachmentsByIssue, setAttachmentsByIssue] =
    useState<Record<string, HybridAttachment[]>>(INITIAL_ATTACHMENTS);

  const sortedIssues = useMemo(() => {
    const copy = [...filteredIssues];
    if (sortOrder === "Key") {
      copy.sort((a, b) => a.key.localeCompare(b.key));
    }
    return copy;
  }, [filteredIssues, sortOrder]);

  const activeIssue =
    sortedIssues.find((i) => i.id === selectedId) ?? sortedIssues[0] ?? null;

  const activeIndex = activeIssue
    ? sortedIssues.findIndex((i) => i.id === activeIssue.id)
    : -1;

  const currentAttachments = activeIssue
    ? (attachmentsByIssue[activeIssue.id] ?? [])
    : [];

  const handleUploadFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!activeIssue || !e.target.files?.length) return;

    const added: HybridAttachment[] = Array.from(e.target.files).map((file) => {
      const isImg = file.type.startsWith("image/");
      return {
        id: `att-${crypto.randomUUID()}`,
        fileName: file.name,
        sizeLabel: formatBytes(file.size),
        kind: isImg ? "image" : "document",
        issueKey: activeIssue.key,
        previewUrl: isImg ? URL.createObjectURL(file) : undefined,
      };
    });

    setAttachmentsByIssue((prev) => ({
      ...prev,
      [activeIssue.id]: [...(prev[activeIssue.id] ?? []), ...added],
    }));

    onUpdateIssue({
      ...activeIssue,
      updatedAgo: "Just now",
      activities: [
        {
          id: `act-${crypto.randomUUID()}`,
          type: "history",
          actorName: "Sam Lee",
          actorInitials: "SL",
          actorBg: "bg-slate-900",
          timeAgo: "Just now",
          summary: `attached ${added.map((a) => a.fileName).join(", ")}`,
        },
        ...activeIssue.activities,
      ],
    });

    e.target.value = "";
  };

  const handleRemoveAttachment = (attId: string) => {
    if (!activeIssue) return;
    setAttachmentsByIssue((prev) => ({
      ...prev,
      [activeIssue.id]: (prev[activeIssue.id] ?? []).filter(
        (a) => a.id !== attId,
      ),
    }));
  };

  const handleStatusChange = (nextStatus: IssueStatusOption) => {
    if (!activeIssue || activeIssue.status === nextStatus) return;
    onUpdateIssue({
      ...activeIssue,
      status: nextStatus,
      updatedAgo: "Just now",
      activities: [
        {
          id: `act-${crypto.randomUUID()}`,
          type: "history",
          actorName: "Sam Lee",
          actorInitials: "SL",
          actorBg: "bg-slate-900",
          timeAgo: "Just now",
          summary: "changed the Status",
          fromValue: activeIssue.status,
          toValue: nextStatus,
        },
        ...activeIssue.activities,
      ],
    });
  };

  const handleSubmitComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeIssue || !commentText.trim()) return;

    onUpdateIssue({
      ...activeIssue,
      updatedAgo: "Just now",
      activities: [
        {
          id: `act-${crypto.randomUUID()}`,
          type: "comment",
          actorName: "Sam Lee",
          actorInitials: "CS",
          actorBg: "bg-slate-900",
          timeAgo: "Just now",
          summary: "added a comment",
          commentText: commentText.trim(),
        },
        ...activeIssue.activities,
      ],
    });
    setCommentText("");
  };

  if (!activeIssue) {
    return (
      <div className="mt-4 flex flex-1 flex-col items-center justify-center rounded-[6px] border border-slate-200 bg-[#FAFBFC] py-16 text-center">
        <p className="text-sm font-medium text-slate-700">
          No matching issues found
        </p>
        <Button
          type="button"
          onClick={onQuickCreate}
          className="mt-3 h-8 rounded-[3px] bg-[#0052CC] px-3 text-xs text-white"
        >
          Create issue
        </Button>
      </div>
    );
  }

  const visibleActivities = activeIssue.activities.filter((act) => {
    if (activityFilter === "All") return true;
    if (activityFilter === "Comments") return act.type === "comment";
    if (activityFilter === "Work log") return act.type === "worklog";
    if (activityFilter === "History") return act.type === "history";
    return true;
  });

  return (
    <div className="mt-4 flex flex-1 flex-col overflow-hidden rounded-[6px] border border-slate-200 bg-white -mb-6">
      <input
        ref={fileInputRef}
        type="file"
        multiple
        onChange={handleUploadFiles}
        className="hidden"
      />
      <div className="grid min-h-0 flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-12 lg:overflow-hidden">
        <div className="flex flex-col justify-between border-b border-slate-200 bg-white lg:col-span-3 lg:border-r lg:border-b-0">
          <div>
            <div className="flex items-center justify-between border-b border-slate-200/80 px-3 py-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                  >
                    <span>{sortOrder}</span>
                    <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  <DropdownMenuItem onClick={() => setSortOrder("Updated")}>
                    Updated
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setSortOrder("Key")}>
                    Key
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() =>
                    setSortOrder((prev) =>
                      prev === "Updated" ? "Key" : "Updated",
                    )
                  }
                  className="rounded p-1 text-slate-500 hover:bg-slate-100"
                >
                  <ArrowUpDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedId(sortedIssues[0]?.id ?? "")}
                  className="rounded p-1 text-slate-500 hover:bg-slate-100"
                >
                  <RotateCw className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="max-h-[460px] divide-y divide-slate-100 overflow-y-auto">
              {sortedIssues.map((item) => {
                const isSelected = item.id === activeIssue.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    className={cn(
                      "flex w-full flex-col gap-2 px-3.5 py-3 text-left transition-colors",
                      isSelected
                        ? "bg-[#E9F2FF]/80"
                        : "bg-white hover:bg-slate-50",
                    )}
                  >
                    <span
                      className={cn(
                        "line-clamp-1 text-[13px] font-medium",
                        isSelected ? "text-[#0052CC]" : "text-slate-800",
                      )}
                    >
                      {item.title}
                    </span>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="flex h-4 w-4 items-center justify-center rounded-[2px] bg-[#4C9AFF] text-white">
                          <CheckSquare className="h-3 w-3" />
                        </span>
                        <span className="text-xs font-medium text-[#0052CC]">
                          {item.key}
                        </span>
                      </div>

                      <Avatar className="h-5 w-5">
                        <AvatarFallback className="bg-[#172B4D] text-[9px] font-semibold text-white">
                          SL
                        </AvatarFallback>
                      </Avatar>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-slate-200/80 px-3 py-2 text-xs text-slate-600">
            <button
              type="button"
              disabled={activeIndex <= 0}
              onClick={() => {
                if (activeIndex > 0) {
                  setSelectedId(sortedIssues[activeIndex - 1].id);
                }
              }}
              className="rounded p-1 hover:bg-slate-100 disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <span>
              1-{sortedIssues.length} of {sortedIssues.length}
            </span>
            <button
              type="button"
              disabled={activeIndex >= sortedIssues.length - 1}
              onClick={() => {
                if (activeIndex < sortedIssues.length - 1) {
                  setSelectedId(sortedIssues[activeIndex + 1].id);
                }
              }}
              className="rounded p-1 hover:bg-slate-100 disabled:opacity-40"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto p-6 lg:col-span-6">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <div className="flex items-center gap-1.5">
              <span className="flex h-4 w-4 items-center justify-center rounded-[2px] bg-[#4C9AFF] text-white">
                <CheckSquare className="h-3 w-3" />
              </span>
              <span className="font-medium text-slate-600">
                {activeIssue.key}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[11px] text-slate-500">
                {activeIndex + 1} of {sortedIssues.length}
              </span>
              <span className="inline-flex items-center gap-1 font-semibold text-[#0052CC]">
                <Eye className="h-3.5 w-3.5" />
                {activeIssue.watchers}
              </span>
              <ThumbsUp className="h-3.5 w-3.5 text-slate-500" />
              <Share2 className="h-3.5 w-3.5 text-slate-500" />
              <MoreHorizontal className="h-4 w-4 text-slate-500" />
            </div>
          </div>

          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
            {activeIssue.title}
          </h2>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              className="h-8 gap-1.5 rounded-[3px] bg-[#F1F2F4] px-3 text-xs font-medium text-slate-700 hover:bg-slate-200/80"
            >
              <Paperclip className="h-3.5 w-3.5" />
              Attach
            </Button>

            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={onQuickCreate}
              className="h-8 gap-1.5 rounded-[3px] bg-[#F1F2F4] px-3 text-xs font-medium text-slate-700 hover:bg-slate-200/80"
            >
              <GitBranch className="h-3.5 w-3.5" />
              Add a child issue
            </Button>

            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="h-8 gap-1.5 rounded-[3px] bg-[#F1F2F4] px-3 text-xs font-medium text-slate-700 hover:bg-slate-200/80"
            >
              <Link2 className="h-3.5 w-3.5" />
              Link issue
              <ChevronDown className="h-3.5 w-3.5" />
            </Button>
          </div>

          <div className="mt-5">
            <h3 className="text-sm font-semibold text-slate-800">
              Description
            </h3>
            <p className="mt-1.5 text-[13px] leading-relaxed text-slate-700">
              {activeIssue.description || (
                <>
                  At this point we could start by{" "}
                  <span className="font-medium text-[#0052CC]">
                    creating wireframe
                  </span>{" "}
                  and reviewing attachment assets.
                </>
              )}
            </p>
          </div>

          <div className="mt-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-slate-800">
                  Attachments
                </h3>
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#EBECF0] px-1.5 text-[11px] font-semibold text-slate-700">
                  {currentAttachments.length}
                </span>
              </div>

              <div className="flex items-center gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 text-slate-500"
                >
                  <MoreHorizontal className="h-3.5 w-3.5" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => fileInputRef.current?.click()}
                  className="h-6 w-6 text-slate-600"
                >
                  <Plus className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>

            <div className="mt-2.5 flex flex-wrap gap-3">
              {currentAttachments.map((att) => (
                <div
                  key={att.id}
                  className="group relative w-52 overflow-hidden rounded-[6px] border border-slate-200 bg-white shadow-2xs transition-all hover:border-slate-300"
                >
                  <div className="flex h-24 items-center justify-center overflow-hidden bg-gradient-to-tr from-rose-300 via-amber-200 to-sky-300">
                    {att.previewUrl ? (
                      <img
                        src={att.previewUrl}
                        alt={att.fileName}
                        className="h-full w-full object-cover"
                      />
                    ) : att.kind === "image" ? (
                      <ImageIcon className="h-7 w-7 text-white/90" />
                    ) : (
                      <FileText className="h-7 w-7 text-slate-600" />
                    )}
                  </div>

                  <div className="p-2.5">
                    <div className="flex items-start justify-between gap-1">
                      <p className="truncate text-xs font-semibold text-slate-800">
                        {att.fileName}
                      </p>
                      <button
                        type="button"
                        onClick={() => handleRemoveAttachment(att.id)}
                        className="rounded p-0.5 text-slate-400 opacity-0 transition-opacity group-hover:opacity-100 hover:text-rose-600"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                    <div className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-600">
                      <span className="flex h-3.5 w-3.5 items-center justify-center rounded-[2px] bg-[#4C9AFF] text-white">
                        <CheckSquare className="h-2.5 w-2.5" />
                      </span>
                      <span className="font-medium text-[#0052CC]">
                        {att.issueKey}
                      </span>
                      <span className="truncate">{att.sizeLabel}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6">
            <h3 className="text-sm font-semibold text-slate-800">Activity</h3>

            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {(["All", "Comments", "Work log", "History"] as const).map(
                  (tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setActivityFilter(tab)}
                      className={cn(
                        "rounded-[3px] px-2.5 py-1 text-xs font-medium transition-colors",
                        activityFilter === tab
                          ? "bg-[#E9F2FF] font-semibold text-[#0052CC]"
                          : "bg-[#F1F2F4] text-slate-700 hover:bg-slate-200/80",
                      )}
                    >
                      {tab}
                    </button>
                  ),
                )}
              </div>
              <span className="text-xs text-slate-500">Newest first</span>
            </div>

            <form
              onSubmit={handleSubmitComment}
              className="mt-3.5 flex gap-2.5"
            >
              <Avatar className="mt-0.5 h-7 w-7 shrink-0">
                <AvatarFallback className="bg-slate-900 text-[10px] font-semibold text-white">
                  CS
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <Input
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Add a comment..."
                  className="h-9 rounded-[4px] border-slate-300 text-xs"
                />
                <p className="mt-1 text-[11px] text-slate-500">
                  <strong className="text-slate-700">Pro tip</strong> : press{" "}
                  <strong>M</strong> to comment
                </p>
              </div>
            </form>

            <div className="mt-4 space-y-3">
              {visibleActivities.map((act) => (
                <div key={act.id} className="flex items-start gap-2.5">
                  <Avatar className="mt-0.5 h-6 w-6 shrink-0">
                    <AvatarFallback
                      className={cn(
                        "text-[9px] font-semibold text-white",
                        act.actorBg,
                      )}
                    >
                      {act.actorInitials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1 text-xs">
                    <div>
                      <span className="font-semibold text-slate-900">
                        {act.actorName}
                      </span>{" "}
                      <span className="text-slate-700">{act.summary}</span>{" "}
                      <span className="text-[11px] text-slate-500">
                        {act.timeAgo}
                      </span>
                    </div>

                    {act.commentText && (
                      <p className="mt-1 rounded border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-slate-800">
                        {act.commentText}
                      </p>
                    )}

                    {(act.fromValue || act.toValue) && (
                      <div className="mt-1 flex items-center gap-1.5 text-[11px]">
                        {act.fromValue && (
                          <span className="rounded bg-[#EBECF0] px-1.5 py-0.5 font-semibold text-slate-700">
                            {act.fromValue}
                          </span>
                        )}
                        {act.fromValue && act.toValue && (
                          <ArrowRight className="h-3 w-3 text-slate-400" />
                        )}
                        {act.toValue && (
                          <span className="rounded bg-[#EBECF0] px-1.5 py-0.5 font-semibold text-slate-700">
                            {act.toValue}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-y-auto border-t border-slate-200 bg-[#FAFBFC]/60 px-4 py-4 lg:col-span-3 lg:border-t-0 lg:border-l">
          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  className={cn(
                    "h-8 gap-1.5 rounded-[3px] px-3 text-xs font-bold uppercase",
                    STATUS_BADGE[activeIssue.status],
                  )}
                >
                  <span>{activeIssue.status}</span>
                  <ChevronDown className="h-3.5 w-3.5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                {(
                  [
                    "TO DO",
                    "CONCEPTING",
                    "DESIGN",
                    "DONE",
                  ] as IssueStatusOption[]
                ).map((st) => (
                  <DropdownMenuItem
                    key={st}
                    onClick={() => handleStatusChange(st)}
                  >
                    {st}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-8 gap-1 rounded-[3px] px-2 text-xs font-medium text-slate-700"
            >
              <Zap className="h-3.5 w-3.5 text-slate-500" />
              Actions
              <ChevronDown className="h-3.5 w-3.5" />
            </Button>
          </div>

          <div className="mt-3 rounded-[6px] border border-slate-200 bg-white p-3">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
              <span>Your pinned fields</span>
              <ChevronUp className="h-3.5 w-3.5 text-slate-500" />
            </div>
            <div className="mt-2 flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1 text-slate-500">
                <Pin className="h-3 w-3 rotate-45" />
                Priority
              </span>
              <span className="inline-flex items-center gap-1 font-medium text-slate-800">
                <Equal className="h-3.5 w-3.5 text-amber-500" />
                {activeIssue.priority}
              </span>
            </div>
          </div>

          <div className="mt-3 rounded-[6px] border border-slate-200 bg-white">
            <button
              type="button"
              onClick={() => setDetailsExpanded((p) => !p)}
              className="flex w-full items-center justify-between border-b border-slate-100 px-3.5 py-2 text-xs font-semibold text-slate-800"
            >
              <span>Details</span>
              <div className="flex items-center gap-1">
                <Settings className="h-3.5 w-3.5 text-slate-400" />
                {detailsExpanded ? (
                  <ChevronUp className="h-3.5 w-3.5 text-slate-500" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
                )}
              </div>
            </button>

            {detailsExpanded && (
              <div className="space-y-2.5 p-3.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Reporter</span>
                  <div className="flex items-center gap-1.5 font-medium text-slate-800">
                    <Avatar className="h-5 w-5">
                      <AvatarFallback className="bg-slate-900 text-[9px] font-semibold text-white">
                        SL
                      </AvatarFallback>
                    </Avatar>
                    <span>{activeIssue.reporter}</span>
                  </div>
                </div>

                {showEmptyFields && (
                  <>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Assignee</span>
                      <span className="text-slate-700">
                        {activeIssue.assignee ?? "Unassigned"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Due date</span>
                      <span className="text-slate-700">
                        {activeIssue.dueDate ?? "None"}
                      </span>
                    </div>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => setShowEmptyFields((p) => !p)}
                  className="rounded-[3px] bg-[#F1F2F4] px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-200/80"
                >
                  {showEmptyFields
                    ? "Hide empty fields"
                    : "Show 10 empty fields"}
                </button>
              </div>
            )}
          </div>

          <div className="mt-3 rounded-[6px] border border-slate-200 bg-white">
            <button
              type="button"
              onClick={() => setPeopleExpanded((p) => !p)}
              className="flex w-full items-center justify-between border-b border-slate-100 px-3.5 py-2 text-xs font-semibold text-slate-800"
            >
              <span>People &amp; Dates</span>
              {peopleExpanded ? (
                <ChevronUp className="h-3.5 w-3.5 text-slate-500" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
              )}
            </button>
            {peopleExpanded && (
              <div className="space-y-1.5 p-3.5 text-xs text-slate-600">
                <div className="flex justify-between">
                  <span className="text-slate-500">Created:</span>
                  <span>{activeIssue.createdAgo}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Updated:</span>
                  <span>{activeIssue.updatedAgo}</span>
                </div>
              </div>
            )}
          </div>

          <div className="mt-3 rounded-[6px] border border-slate-200 bg-white">
            <button
              type="button"
              onClick={() => setTimeTrackingExpanded((p) => !p)}
              className="flex w-full items-center justify-between border-b border-slate-100 px-3.5 py-2 text-xs font-semibold text-slate-800"
            >
              <span>Time Tracking</span>
              {timeTrackingExpanded ? (
                <ChevronUp className="h-3.5 w-3.5 text-slate-500" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
              )}
            </button>
            {timeTrackingExpanded && (
              <div className="space-y-2 p-3.5 text-xs">
                <div>
                  <div className="flex justify-between text-[11px] text-slate-500">
                    <span>Logged</span>
                    <span>{activeIssue.timeTracking.loggedText || "30m"}</span>
                  </div>
                  <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                    <div className="h-full w-2/5 bg-emerald-600" />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-[11px] text-slate-500">
                    <span>Remaining</span>
                    <span>
                      {activeIssue.timeTracking.remainingText || "3h"}
                    </span>
                  </div>
                  <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                    <div className="h-full w-3/4 bg-amber-500" />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
