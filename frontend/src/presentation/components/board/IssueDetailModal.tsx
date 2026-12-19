"use client";

import React, { useEffect, useState } from "react";
import {
  CheckSquare,
  Eye,
  ThumbsUp,
  Share2,
  MoreHorizontal,
  X,
  Paperclip,
  GitBranch,
  Link2,
  ChevronDown,
  ChevronUp,
  Zap,
  Pin,
  Settings,
  ArrowUp,
  ArrowDown,
  Equal,
  ArrowRight,
  ArrowUpDown,
  Sparkles,
  Plus,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { cn } from "@/lib/utils";

export type IssueStatusOption = "TO DO" | "CONCEPTING" | "DESIGN" | "DONE";
export type IssuePriorityOption = "Highest" | "High" | "Medium" | "Low";
export type ActivityFilterTab =
  | "All"
  | "Comments"
  | "History"
  | "Work log"
  | "Approvals";

export interface ChildIssueItem {
  id: string;
  key: string;
  title: string;
  status: IssueStatusOption;
  priority: IssuePriorityOption;
  assigneeInitials: string;
  done: boolean;
}

export interface LinkedIssueItem {
  id: string;
  key: string;
  relation: string;
  title: string;
  status: IssueStatusOption;
  priority: IssuePriorityOption;
  assigneeInitials: string;
}

export interface IssueActivityEntry {
  id: string;
  type: "comment" | "history" | "worklog" | "approval";
  actorName: string;
  actorInitials: string;
  actorBg: string;
  timeAgo: string;
  summary: string;
  fromValue?: string;
  toValue?: string;
  commentText?: string;
  canEditDelete?: boolean;
}

export interface IssueDetailData {
  id: string;
  key: string;
  title: string;
  description: string;
  status: IssueStatusOption;
  assignee: string | null;
  reporter: string;
  priority: IssuePriorityOption;
  labels: string[];
  dueDate: string | null;
  timeTracking: {
    loggedText: string;
    remainingText: string;
    progressPercent: number;
    includeChildIssues: boolean;
  };
  startDate: string | null;
  category: string | null;
  team: string | null;
  createdAgo: string;
  updatedAgo: string;
  watchers: number;
  likes: number;
  childIssues: ChildIssueItem[];
  linkedIssues: LinkedIssueItem[];
  activities: IssueActivityEntry[];
}

interface IssueDetailModalProps {
  issue: IssueDetailData | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdateIssue: (updated: IssueDetailData) => void;
}

const STATUS_STYLES: Record<IssueStatusOption, string> = {
  "TO DO": "bg-slate-200/80 text-slate-700",
  CONCEPTING: "bg-blue-100 text-[#0052CC]",
  DESIGN: "bg-purple-100 text-purple-700",
  DONE: "bg-emerald-100 text-emerald-700",
};

function PriorityIcon({ priority }: { priority: IssuePriorityOption }) {
  if (priority === "Highest" || priority === "High") {
    return (
      <ArrowUp
        className={cn(
          "h-3.5 w-3.5",
          priority === "Highest" ? "text-rose-600" : "text-orange-500",
        )}
      />
    );
  }
  if (priority === "Low") {
    return <ArrowDown className="h-3.5 w-3.5 text-sky-600" />;
  }
  return <Equal className="h-3.5 w-3.5 text-amber-500" />;
}

export function IssueDetailModal({
  issue,
  open,
  onOpenChange,
  onUpdateIssue,
}: IssueDetailModalProps) {
  const [draft, setDraft] = useState<IssueDetailData | null>(issue);
  const [editingTitle, setEditingTitle] = useState(false);
  const [editingDesc, setEditingDesc] = useState(false);
  const [activityTab, setActivityTab] = useState<ActivityFilterTab>("Comments");
  const [newestFirst, setNewestFirst] = useState(true);
  const [commentInput, setCommentInput] = useState("");
  const [detailsOpen, setDetailsOpen] = useState(true);
  const [hideEmptyFields, setHideEmptyFields] = useState(true);
  const [pinnedBannerVisible, setPinnedBannerVisible] = useState(true);
  const [addingChild, setAddingChild] = useState(false);
  const [newChildTitle, setNewChildTitle] = useState("");
  const [liked, setLiked] = useState(false);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (!active) return;
      setDraft(issue);
      setEditingTitle(false);
      setEditingDesc(false);
      setAddingChild(false);
      setNewChildTitle("");
    });

    return () => {
      active = false;
    };
  }, [issue]);

  if (!draft) return null;

  const commitDraft = (next: IssueDetailData) => {
    const stamped: IssueDetailData = {
      ...next,
      updatedAgo: "Just now",
    };
    setDraft(stamped);
    onUpdateIssue(stamped);
  };

  const appendHistory = (
    base: IssueDetailData,
    summary: string,
    fromValue?: string,
    toValue?: string,
  ): IssueActivityEntry[] => [
    {
      id: crypto.randomUUID(),
      type: "history",
      actorName: "Sam Lee",
      actorInitials: "SL",
      actorBg: "bg-slate-900",
      timeAgo: "Just now",
      summary,
      fromValue,
      toValue,
    },
    ...base.activities,
  ];

  const handleStatusChange = (status: IssueStatusOption) => {
    if (draft.status === status) return;
    commitDraft({
      ...draft,
      status,
      activities: appendHistory(
        draft,
        "changed the Status",
        draft.status,
        status,
      ),
    });
  };

  const handlePriorityChange = (priority: IssuePriorityOption) => {
    if (draft.priority === priority) return;
    commitDraft({
      ...draft,
      priority,
      activities: appendHistory(
        draft,
        "changed the Priority",
        draft.priority,
        priority,
      ),
    });
  };

  const handleAssignToMe = () => {
    commitDraft({
      ...draft,
      assignee: "Sam Lee",
      activities: appendHistory(
        draft,
        "updated the Assignee",
        draft.assignee ?? "Unassigned",
        "Sam Lee",
      ),
    });
  };

  const handleAddComment = (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = commentInput.trim();
    if (!trimmed) return;

    const entry: IssueActivityEntry = {
      id: crypto.randomUUID(),
      type: "comment",
      actorName: "Sam Lee",
      actorInitials: "CS",
      actorBg: "bg-slate-900",
      timeAgo: "Just now",
      summary: "added a comment",
      commentText: trimmed,
    };

    commitDraft({
      ...draft,
      activities: [entry, ...draft.activities],
    });
    setCommentInput("");
  };

  const handleAddChildIssue = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newChildTitle.trim();
    if (!trimmed) return;

    const nextIndex = draft.childIssues.length + 10;
    const child: ChildIssueItem = {
      id: crypto.randomUUID(),
      key: `LP-${nextIndex}`,
      title: trimmed,
      status: "TO DO",
      priority: "Medium",
      assigneeInitials: "SL",
      done: false,
    };

    commitDraft({
      ...draft,
      childIssues: [...draft.childIssues, child],
      activities: appendHistory(draft, `added child issue ${child.key}`),
    });
    setNewChildTitle("");
    setAddingChild(false);
  };

  const handleDeleteWorklog = (activityId: string) => {
    commitDraft({
      ...draft,
      activities: draft.activities.filter((a) => a.id !== activityId),
    });
  };

  const doneChildrenCount = draft.childIssues.filter((c) => c.done).length;
  const childProgressPercent =
    draft.childIssues.length > 0
      ? Math.round((doneChildrenCount / draft.childIssues.length) * 100)
      : 0;

  const matchingActivities = draft.activities.filter((act) => {
      if (activityTab === "All") return true;
      if (activityTab === "Comments") return act.type === "comment";
      if (activityTab === "History") return act.type === "history";
      if (activityTab === "Work log") return act.type === "worklog";
      if (activityTab === "Approvals") return act.type === "approval";
      return true;
    });
  const filteredActivities = newestFirst
    ? matchingActivities
    : [...matchingActivities].reverse();

  const activityTabs: ActivityFilterTab[] = [
    "All",
    "Comments",
    "History",
    "Work log",
    "Approvals",
  ];

  const hasTimeTracking =
    Boolean(draft.timeTracking.loggedText) ||
    Boolean(draft.timeTracking.remainingText);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="flex max-h-[90vh] h-[90vh] min-w-[80vw] max-w-[1140px] flex-col overflow-hidden rounded-[8px] border border-slate-200 bg-white p-0 shadow-2xl"
      >
        <DialogHeader className="flex shrink-0 flex-row items-center justify-between px-7 pt-5 pb-2 text-left">
          <div className="flex items-center gap-2">
            <span className="flex h-4 w-4 items-center justify-center rounded-[2px] bg-[#4C9AFF] text-white">
              <CheckSquare className="h-3 w-3" />
            </span>
            <DialogTitle className="text-[13px] font-medium text-slate-600">
              {draft.key}
            </DialogTitle>
          </div>

          <div className="flex items-center gap-1 text-slate-600">
            <Button
              variant="ghost"
              size="sm"
              className="h-8 gap-1.5 rounded-[3px] px-2 text-xs font-semibold text-[#0052CC] hover:bg-blue-50"
            >
              <Eye className="h-4 w-4" />
              <span>{draft.watchers}</span>
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                const nextLiked = !liked;
                setLiked(nextLiked);
                commitDraft({
                  ...draft,
                  likes: draft.likes + (nextLiked ? 1 : -1),
                });
              }}
              className={cn(
                "h-8 gap-1.5 rounded-[3px] px-2 text-xs font-medium hover:bg-slate-100",
                liked && "text-[#0052CC]",
              )}
            >
              <ThumbsUp className="h-3.5 w-3.5" />
              {draft.likes > 0 && <span>{draft.likes}</span>}
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-[3px] text-slate-600 hover:bg-slate-100"
            >
              <Share2 className="h-3.5 w-3.5" />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-[3px] text-slate-600 hover:bg-slate-100"
            >
              <MoreHorizontal className="h-4 w-4" />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              onClick={() => onOpenChange(false)}
              aria-label="Close modal"
              className="h-8 w-8 rounded-[3px] text-slate-600 hover:bg-slate-100"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>

        <div className="grid min-h-0 flex-1 grid-cols-1 overflow-y-auto px-7 pt-1 pb-7 lg:grid-cols-12 lg:gap-8 lg:overflow-hidden">
          <div className="min-w-0 overflow-y-auto pr-1 lg:col-span-7">
            {editingTitle ? (
              <Input
                autoFocus
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                onBlur={() => {
                  setEditingTitle(false);
                  if (draft.title.trim()) {
                    commitDraft({ ...draft, title: draft.title.trim() });
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    setEditingTitle(false);
                    if (draft.title.trim()) {
                      commitDraft({ ...draft, title: draft.title.trim() });
                    }
                  }
                }}
                className="h-10 text-xl font-semibold text-slate-900"
              />
            ) : (
              <h2
                onClick={() => setEditingTitle(true)}
                className="cursor-pointer rounded-[4px] px-1.5 py-1 text-2xl font-semibold tracking-tight text-slate-900 transition-colors hover:bg-slate-100"
              >
                {draft.title}
              </h2>
            )}

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                className="h-8 gap-1.5 rounded-[3px] bg-[#F1F2F4] px-3 text-[13px] font-medium text-slate-700 hover:bg-slate-200/80"
              >
                <Paperclip className="h-3.5 w-3.5" />
                Attach
              </Button>

              <Button
                variant="secondary"
                size="sm"
                onClick={() => setAddingChild((prev) => !prev)}
                className="h-8 gap-1.5 rounded-[3px] bg-[#F1F2F4] px-3 text-[13px] font-medium text-slate-700 hover:bg-slate-200/80"
              >
                <GitBranch className="h-3.5 w-3.5" />
                Add a child issue
              </Button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="h-8 gap-1.5 rounded-[3px] bg-[#F1F2F4] px-3 text-[13px] font-medium text-slate-700 hover:bg-slate-200/80"
                  >
                    <Link2 className="h-3.5 w-3.5" />
                    Link issue
                    <ChevronDown className="h-3.5 w-3.5 opacity-70" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  <DropdownMenuItem>is blocked by</DropdownMenuItem>
                  <DropdownMenuItem>blocks</DropdownMenuItem>
                  <DropdownMenuItem>relates to</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <Button
                variant="secondary"
                size="icon"
                className="h-8 w-8 rounded-[3px] bg-[#F1F2F4] text-slate-700 hover:bg-slate-200/80"
              >
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </div>

            <div className="mt-6">
              <h3 className="px-1.5 text-sm font-semibold text-slate-800">
                Description
              </h3>
              {editingDesc ? (
                <div className="mt-2 space-y-2 px-1.5">
                  <textarea
                    autoFocus
                    rows={4}
                    value={draft.description}
                    onChange={(e) =>
                      setDraft({ ...draft, description: e.target.value })
                    }
                    placeholder="Add a description..."
                    className="w-full rounded-[4px] border border-[#2684FF] bg-white p-2.5 text-[13px] text-slate-800 focus:ring-2 focus:ring-[#2684FF]/20 focus:outline-none"
                  />
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      onClick={() => {
                        setEditingDesc(false);
                        commitDraft(draft);
                      }}
                      className="h-7 rounded-[3px] bg-[#0052CC] px-3 text-xs font-medium text-white hover:bg-[#0747A6]"
                    >
                      Save
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setEditingDesc(false)}
                      className="h-7 rounded-[3px] px-2.5 text-xs"
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <div
                  onClick={() => setEditingDesc(true)}
                  className="mt-1.5 cursor-pointer rounded-[4px] px-1.5 py-2 text-[13px] text-slate-500 transition-colors hover:bg-slate-100"
                >
                  {draft.description || "Add a description..."}
                </div>
              )}
            </div>

            {(draft.childIssues.length > 0 || addingChild) && (
              <div className="mt-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-800">
                    Child issues
                  </h3>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900"
                    >
                      Order by
                      <ChevronDown className="h-3.5 w-3.5" />
                    </button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 text-slate-600"
                    >
                      <MoreHorizontal className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setAddingChild((prev) => !prev)}
                      className="h-6 w-6 text-slate-600"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </Button>
                    <span className="inline-flex h-6 items-center gap-1 rounded-[3px] bg-blue-50 px-2 text-xs font-medium text-[#0052CC]">
                      <Sparkles className="h-3 w-3" />
                      Suggest subtasks
                    </span>
                  </div>
                </div>

                {draft.childIssues.length > 0 && (
                  <div className="mt-2.5 flex items-center gap-3">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200">
                      <div
                        className="h-full bg-emerald-600 transition-all duration-300"
                        style={{ width: `${childProgressPercent}%` }}
                      />
                    </div>
                    <span className="text-xs font-medium text-slate-500">
                      {childProgressPercent}% Done
                    </span>
                  </div>
                )}

                {addingChild && (
                  <form
                    onSubmit={handleAddChildIssue}
                    className="mt-2.5 flex items-center gap-2"
                  >
                    <Input
                      autoFocus
                      value={newChildTitle}
                      onChange={(e) => setNewChildTitle(e.target.value)}
                      placeholder="What needs to be done?"
                      className="h-8 text-[13px]"
                    />
                    <Button
                      type="submit"
                      size="sm"
                      className="h-8 rounded-[3px] bg-[#0052CC] px-3 text-xs hover:bg-[#0747A6]"
                    >
                      Add
                    </Button>
                  </form>
                )}

                {draft.childIssues.length > 0 && (
                  <div className="mt-2.5 divide-y divide-slate-200/80 rounded-[4px] border border-slate-200/90 bg-white">
                    {draft.childIssues.map((child) => (
                      <div
                        key={child.id}
                        className="flex items-center justify-between gap-2 px-3 py-2 text-[13px] transition-colors hover:bg-slate-50"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-[2px] bg-[#4C9AFF] text-white">
                            <CheckSquare className="h-3 w-3" />
                          </span>
                          <span className="shrink-0 text-xs font-medium text-[#0052CC]">
                            {child.key}
                          </span>
                          <span className="truncate text-slate-800">
                            {child.title}
                          </span>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          <PriorityIcon priority={child.priority} />
                          <Avatar className="h-5 w-5">
                            <AvatarFallback className="bg-slate-800 text-[9px] font-semibold text-white">
                              {child.assigneeInitials}
                            </AvatarFallback>
                          </Avatar>
                          <Badge
                            variant="secondary"
                            className={cn(
                              "rounded-[3px] px-1.5 py-0.5 text-[10px] font-bold uppercase",
                              STATUS_STYLES[child.status],
                            )}
                          >
                            {child.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {draft.linkedIssues.length > 0 && (
              <div className="mt-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-800">
                    Linked issues
                  </h3>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 text-slate-600"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </Button>
                </div>

                {draft.linkedIssues.map((link) => (
                  <div key={link.id} className="mt-2">
                    <p className="mb-1.5 text-xs font-medium text-slate-500">
                      {link.relation}
                    </p>
                    <div className="flex items-center justify-between gap-2 rounded-[4px] border border-slate-200/90 bg-white px-3 py-2 text-[13px] transition-colors hover:bg-slate-50">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-[2px] bg-[#4C9AFF] text-white">
                          <CheckSquare className="h-3 w-3" />
                        </span>
                        <span className="shrink-0 text-xs font-medium text-[#0052CC]">
                          {link.key}
                        </span>
                        <span className="truncate text-slate-800">
                          {link.title}
                        </span>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <PriorityIcon priority={link.priority} />
                        <Avatar className="h-5 w-5">
                          <AvatarFallback className="bg-slate-800 text-[9px] font-semibold text-white">
                            {link.assigneeInitials}
                          </AvatarFallback>
                        </Avatar>
                        <Badge
                          variant="secondary"
                          className={cn(
                            "rounded-[3px] px-1.5 py-0.5 text-[10px] font-bold uppercase",
                            STATUS_STYLES[link.status],
                          )}
                        >
                          {link.status}
                        </Badge>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-7">
              <h3 className="text-sm font-semibold text-slate-800">Activity</h3>

              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 text-xs text-slate-600">Show:</span>
                  {activityTabs.map((tab) => {
                    const active = activityTab === tab;
                    return (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setActivityTab(tab)}
                        className={cn(
                          "rounded-[3px] px-2.5 py-1 text-xs font-medium transition-colors",
                          active
                            ? "bg-[#E9F2FF] font-semibold text-[#0052CC]"
                            : "bg-[#F1F2F4] text-slate-700 hover:bg-slate-200/80",
                        )}
                      >
                        {tab}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2">
                  <span className="inline-flex cursor-not-allowed items-center gap-1 rounded-[3px] bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-400">
                    Summarize
                  </span>
                  <button
                    type="button"
                    onClick={() => setNewestFirst((prev) => !prev)}
                    className="inline-flex items-center gap-1 rounded px-1.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                  >
                    <span>{newestFirst ? "Newest first" : "Oldest first"}</span>
                    <ArrowUpDown className="h-3.5 w-3.5 text-slate-500" />
                  </button>
                </div>
              </div>

              {activityTab === "Comments" && (
                <form onSubmit={handleAddComment} className="mt-4">
                  <div className="flex items-start gap-3">
                    <Avatar className="mt-0.5 h-8 w-8 shrink-0">
                      <AvatarFallback className="bg-slate-900 text-xs font-semibold text-white">
                        CS
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <Input
                        value={commentInput}
                        onChange={(e) => setCommentInput(e.target.value)}
                        placeholder="Add a comment..."
                        className="h-10 rounded-[4px] border-slate-300 text-[13px] focus-visible:border-[#2684FF] focus-visible:ring-2 focus-visible:ring-[#2684FF]/20"
                      />
                      <div className="mt-1.5 flex items-center justify-between">
                        <p className="text-[11px] text-slate-500">
                          <strong className="font-semibold text-slate-700">
                            Pro tip
                          </strong>{" "}
                          : press <strong className="font-bold">M</strong> to
                          comment
                        </p>
                        {commentInput.trim() && (
                          <Button
                            type="submit"
                            size="sm"
                            className="h-7 rounded-[3px] bg-[#0052CC] px-3 text-xs font-medium text-white hover:bg-[#0747A6]"
                          >
                            Save
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </form>
              )}

              <div className="mt-5 space-y-4">
                {filteredActivities.map((act) => (
                  <div key={act.id} className="flex items-start gap-3">
                    <Avatar className="mt-0.5 h-7 w-7 shrink-0">
                      <AvatarFallback
                        className={cn(
                          "text-[10px] font-semibold text-white",
                          act.actorBg,
                        )}
                      >
                        {act.actorInitials}
                      </AvatarFallback>
                    </Avatar>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5 text-[13px]">
                        <span className="font-semibold text-slate-900">
                          {act.actorName}
                        </span>
                        <span className="text-slate-700">{act.summary}</span>
                        <span className="text-xs text-slate-500">
                          {act.timeAgo}
                        </span>
                      </div>

                      {act.commentText && (
                        <p className="mt-1 rounded-[4px] border border-slate-200 bg-slate-50/70 p-2.5 text-[13px] text-slate-800">
                          {act.commentText}
                        </p>
                      )}

                      {(act.fromValue || act.toValue) && (
                        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
                          {act.fromValue && (
                            <span className="rounded-[3px] bg-[#EBECF0] px-1.5 py-0.5 font-semibold text-slate-700 uppercase">
                              {act.fromValue}
                            </span>
                          )}
                          {act.fromValue && act.toValue && (
                            <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                          )}
                          {act.toValue && (
                            <span className="rounded-[3px] bg-[#EBECF0] px-1.5 py-0.5 font-semibold text-slate-700 uppercase">
                              {act.toValue}
                            </span>
                          )}
                        </div>
                      )}

                      {act.canEditDelete && (
                        <div className="mt-1 flex items-center gap-2 text-xs font-medium text-slate-600">
                          <button
                            type="button"
                            className="hover:text-slate-900 hover:underline"
                          >
                            Edit
                          </button>
                          <span>·</span>
                          <button
                            type="button"
                            onClick={() => handleDeleteWorklog(act.id)}
                            className="hover:text-rose-600 hover:underline"
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-6 min-w-0 overflow-y-auto pr-1 lg:col-span-5 lg:mt-0">
            <div className="flex items-center gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="h-8 gap-1.5 rounded-[3px] bg-[#F1F2F4] px-3 text-xs font-bold tracking-wide text-slate-700 uppercase hover:bg-slate-200/80"
                  >
                    <span>{draft.status}</span>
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

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 gap-1.5 rounded-[3px] px-2.5 text-[13px] font-medium text-slate-700 hover:bg-slate-100"
                  >
                    <Zap className="h-3.5 w-3.5 text-slate-500" />
                    <span>Actions</span>
                    <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  <DropdownMenuItem onClick={handleAssignToMe}>
                    Assign to me
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onOpenChange(false)}>
                    Close issue modal
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            {pinnedBannerVisible && (
              <div className="mt-4 rounded-[6px] border border-slate-200 bg-white p-3.5 shadow-2xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-800">
                    Pinned fields
                  </span>
                  <button
                    type="button"
                    onClick={() => setPinnedBannerVisible(false)}
                    className="rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                <p className="mt-1.5 flex flex-wrap items-center gap-1 text-xs text-slate-500">
                  <span>Click on the</span>
                  <Pin className="inline h-3 w-3 rotate-45 text-slate-500" />
                  <span>next to a field label to start pinning.</span>
                </p>
              </div>
            )}

            <div className="mt-3 rounded-[6px] border border-slate-200 bg-white shadow-2xs">
              <div className="flex items-center justify-between border-b border-slate-200/80 px-4 py-2.5">
                <span className="text-[13px] font-semibold text-slate-800">
                  Details
                </span>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 text-slate-500 hover:bg-slate-100"
                  >
                    <Settings className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setDetailsOpen((prev) => !prev)}
                    className="h-6 w-6 text-slate-500 hover:bg-slate-100"
                  >
                    {detailsOpen ? (
                      <ChevronUp className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" />
                    )}
                  </Button>
                </div>
              </div>

              {detailsOpen && (
                <div className="space-y-3 p-4 text-[13px]">
                  {(!hideEmptyFields || draft.assignee) && (
                    <div className="grid grid-cols-12 items-start gap-2">
                      <span className="col-span-5 pt-1 text-slate-500">
                        Assignee
                      </span>
                      <div className="col-span-7">
                        <div className="flex items-center gap-2">
                          <Avatar className="h-6 w-6">
                            <AvatarFallback className="bg-slate-500 text-[10px] font-semibold text-white">
                              {draft.assignee
                                ? draft.assignee
                                    .split(" ")
                                    .map((p) => p[0])
                                    .join("")
                                : "?"}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-slate-700">
                            {draft.assignee ?? "Unassigned"}
                          </span>
                        </div>
                        {!draft.assignee && (
                          <button
                            type="button"
                            onClick={handleAssignToMe}
                            className="mt-1 text-xs font-medium text-[#0052CC] hover:underline"
                          >
                            Assign to me
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-12 items-center gap-2">
                    <span className="col-span-5 text-slate-500">Reporter</span>
                    <div className="col-span-7 flex items-center gap-2">
                      <Avatar className="h-6 w-6">
                        <AvatarFallback className="bg-slate-900 text-[10px] font-semibold text-white">
                          CS
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-slate-800">{draft.reporter}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-12 items-center gap-2">
                    <span className="col-span-5 text-slate-500">Priority</span>
                    <div className="col-span-7">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button
                            type="button"
                            className="inline-flex items-center gap-1.5 rounded px-1.5 py-0.5 text-[13px] text-slate-800 transition-colors hover:bg-slate-100"
                          >
                            <PriorityIcon priority={draft.priority} />
                            <span>{draft.priority}</span>
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start">
                          {(
                            [
                              "Highest",
                              "High",
                              "Medium",
                              "Low",
                            ] as IssuePriorityOption[]
                          ).map((pr) => (
                            <DropdownMenuItem
                              key={pr}
                              onClick={() => handlePriorityChange(pr)}
                            >
                              {pr}
                            </DropdownMenuItem>
                          ))}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>

                  {(!hideEmptyFields || draft.labels.length > 0) && (
                    <div className="grid grid-cols-12 items-center gap-2">
                      <span className="col-span-5 text-slate-500">Labels</span>
                      <span className="col-span-7 text-slate-500">
                        {draft.labels.length > 0
                          ? draft.labels.join(", ")
                          : "None"}
                      </span>
                    </div>
                  )}

                  {(!hideEmptyFields || draft.dueDate) && (
                    <div className="grid grid-cols-12 items-center gap-2">
                      <span className="col-span-5 text-slate-500">
                        Due date
                      </span>
                      <span className="col-span-7 text-slate-500">
                        {draft.dueDate ?? "None"}
                      </span>
                    </div>
                  )}

                  {(!hideEmptyFields || hasTimeTracking) && (
                    <div className="grid grid-cols-12 items-start gap-2">
                      <span className="col-span-5 pt-0.5 text-slate-500">
                        Time tracking
                      </span>
                      <div className="col-span-7 space-y-1.5">
                        {hasTimeTracking ? (
                          <>
                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                              <div
                                className="h-full bg-[#0052CC]"
                                style={{
                                  width: `${draft.timeTracking.progressPercent}%`,
                                }}
                              />
                            </div>
                            <div className="flex items-center justify-between text-[11px] text-slate-500">
                              <span>{draft.timeTracking.loggedText}</span>
                              <span>{draft.timeTracking.remainingText}</span>
                            </div>
                            <label className="flex cursor-pointer items-center gap-2 pt-0.5 text-xs text-slate-700">
                              <input
                                type="checkbox"
                                checked={draft.timeTracking.includeChildIssues}
                                onChange={(e) =>
                                  commitDraft({
                                    ...draft,
                                    timeTracking: {
                                      ...draft.timeTracking,
                                      includeChildIssues: e.target.checked,
                                    },
                                  })
                                }
                                className="h-3.5 w-3.5 rounded border-slate-300 text-[#0052CC]"
                              />
                              <span>Include child issues</span>
                            </label>
                          </>
                        ) : (
                          <span className="text-slate-500">No time logged</span>
                        )}
                      </div>
                    </div>
                  )}

                  {(!hideEmptyFields || draft.startDate) && (
                    <div className="grid grid-cols-12 items-center gap-2">
                      <span className="col-span-5 text-slate-500">
                        Start date
                      </span>
                      <span className="col-span-7 text-slate-500">
                        {draft.startDate ?? "None"}
                      </span>
                    </div>
                  )}

                  {(!hideEmptyFields || draft.category) && (
                    <div className="grid grid-cols-12 items-center gap-2">
                      <span className="col-span-5 text-slate-500">
                        Category
                      </span>
                      <span className="col-span-7 text-slate-500">
                        {draft.category ?? "None"}
                      </span>
                    </div>
                  )}

                  {(!hideEmptyFields || draft.team) && (
                    <div className="grid grid-cols-12 items-center gap-2">
                      <span className="col-span-5 text-slate-500">Team</span>
                      <span className="col-span-7 text-slate-500">
                        {draft.team ?? "None"}
                      </span>
                    </div>
                  )}

                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => setHideEmptyFields((prev) => !prev)}
                      className="rounded-[3px] bg-[#F1F2F4] px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-200/80"
                    >
                      {hideEmptyFields
                        ? "Show 6 empty fields"
                        : "Hide empty fields"}
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-3 flex items-center justify-between px-1 text-xs text-slate-500">
              <div className="space-y-0.5">
                <p>Created {draft.createdAgo}</p>
                <p>Updated {draft.updatedAgo}</p>
              </div>
              <button
                type="button"
                className="inline-flex items-center gap-1 font-medium text-slate-600 hover:text-slate-900"
              >
                <Settings className="h-3.5 w-3.5" />
                <span>Configure</span>
              </button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
