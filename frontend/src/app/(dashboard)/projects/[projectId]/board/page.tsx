"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  Pin,
  Settings,
  BarChart3,
  Kanban,
  List,
  Calendar,
  CalendarDays,
  GanttChartSquare,
  GitPullRequestDraft,
  FileSpreadsheet,
  FileText,
  Paperclip,
  Search,
  UserPlus,
  Share2,
  ListFilter,
  MoreHorizontal,
  Plus,
  GripVertical,
  Check,
  ChevronUp,
  CheckCircle2,
  Circle,
  Maximize2,
  Minimize2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DEFAULT_BOARD_COLUMNS,
  WorkItem,
  WorkItemStatus,
} from "@/domain/board/work-item";
import {
  CreateWorkItemUseCase,
  GetBoardUseCase,
  MoveWorkItemUseCase,
} from "@/application/board/board.use-cases";
import { InMemoryBoardRepository } from "@/infrastructure/board/in-memory-board.repository";
import {
  IssueDetailData,
  IssueDetailModal,
  IssueStatusOption,
} from "@/presentation/components/board/IssueDetailModal";
import { cn } from "@/lib/utils";
import { CreateIssueModal } from "@/presentation/components/board/CreateIssueModal";
import {
  buildListRowsFromDetails,
  ProjectListView,
} from "@/presentation/components/board/ProjectListView";
import { ProjectCalendarView } from "@/presentation/components/board/ProjectCalendarView";
import { ProjectTimelineView } from "@/presentation/components/board/ProjectTimelineView";
import { ProjectApprovalsView } from "@/presentation/components/board/ProjectApprovalsView";
import { ProjectAttachmentsView } from "@/presentation/components/board/ProjectAttachmentsView";
import { ProjectPagesView } from "@/presentation/components/board/ProjectPagesView";
import { ProjectFormsView } from "@/presentation/components/board/ProjectFormsView";
import { ProjectIssuesHybridView } from "@/presentation/components/board/ProjectIssuesHybridView";
import { ProjectSummaryView } from "@/presentation/components/board/ProjectSummaryView";
import { QuickstartDrawer } from "@/presentation/components/workspace/QuickstartDrawer";

const INITIAL_CHECKLIST = [
  { id: "c1", title: "Project created", done: true },
  { id: "c2", title: "Get started with list", done: true, hasGuide: true },
  { id: "c3", title: "View dates on calendar", done: false },
  { id: "c4", title: "Plan ahead with timeline", done: false },
  {
    id: "c5",
    title: "Collect information for your team with forma",
    done: false,
  },
  { id: "c6", title: "Personalize your project", done: false },
  { id: "c7", title: "Find help and give feedback", done: false },
];

function mapWorkStatusToModalStatus(status: WorkItemStatus): IssueStatusOption {
  if (status === "TODO") return "TO DO";
  return status;
}

function mapModalStatusToWorkStatus(status: IssueStatusOption): WorkItemStatus {
  if (status === "TO DO" || status === "DONE") return "TODO";
  return status;
}

export default function ProjectPage() {
  const params = useParams<{ projectId: string }>();
  const projectId = params?.projectId ?? "landing-page";

  const boardUseCases = useMemo(() => {
    const repo = new InMemoryBoardRepository();
    return {
      getBoard: new GetBoardUseCase(repo),
      createItem: new CreateWorkItemUseCase(repo),
      moveItem: new MoveWorkItemUseCase(repo),
    };
  }, []);

  const [activeTab, setActiveTab] = useState("Board");
  const [searchQuery, setSearchQuery] = useState("");
  const [items, setItems] = useState<WorkItem[]>([]);
  const [issueDetailsMap, setIssueDetailsMap] = useState<
    Record<string, IssueDetailData>
  >({});

  const [selectedIssueId, setSelectedIssueId] = useState<string | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);

  const [draggedItemId, setDraggedItemId] = useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<WorkItemStatus | null>(
    null,
  );
  const [dragOverItemId, setDragOverItemId] = useState<string | null>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newStatus, setNewStatus] = useState<WorkItemStatus>("TODO");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [quickstartOpen, setQuickstartOpen] = useState(true);
  const [quickstartExpanded, setQuickstartExpanded] = useState(false);
  const [checklist, setChecklist] = useState(INITIAL_CHECKLIST);

  useEffect(() => {
    boardUseCases.getBoard.execute(projectId).then((loaded) => {
      setItems(loaded);
      setIssueDetailsMap((prev) => {
        const next = { ...prev };
        loaded.forEach((item, index) => {
          if (!next[item.id]) {
            next[item.id] = buildIssueDetailFromWorkItem(item, index);
          }
        });
        return next;
      });
    });
  }, [boardUseCases, projectId]);

  const projectTitle =
    projectId === "landing-page"
      ? "Landing page"
      : projectId.replaceAll("-", " ");

  const completedCount = checklist.filter((item) => item.done).length;
  const progressPercent = Math.round((completedCount / checklist.length) * 100);

  const handleOpenCreate = (status: WorkItemStatus = "TODO") => {
    setNewStatus(status);
    setNewTitle("");
    setErrorMsg(null);
    setCreateOpen(true);
  };

  const handleCreateItem = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const created = await boardUseCases.createItem.execute({
        projectId,
        title: newTitle,
        status: newStatus,
      });
      setItems((prev) => [...prev, created]);
      setIssueDetailsMap((prev) => ({
        ...prev,
        [created.id]: buildIssueDetailFromWorkItem(
          created,
          prev ? Object.keys(prev).length : 0,
        ),
      }));
      setCreateOpen(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Cannot create item");
    }
  };

  const handleOpenIssueModal = (item: WorkItem, index: number) => {
    setIssueDetailsMap((prev) => {
      if (prev[item.id]) return prev;
      return {
        ...prev,
        [item.id]: buildIssueDetailFromWorkItem(item, index),
      };
    });
    setSelectedIssueId(item.id);
    setDetailModalOpen(true);
  };

  const handleUpdateIssueFromModal = async (updated: IssueDetailData) => {
    setIssueDetailsMap((prev) => ({
      ...prev,
      [updated.id]: updated,
    }));

    const currentItem = items.find((i) => i.id === updated.id);
    if (!currentItem) return;

    const targetWorkStatus = mapModalStatusToWorkStatus(updated.status);
    if (currentItem.status !== targetWorkStatus) {
      const movedItems = await boardUseCases.moveItem.execute({
        itemId: updated.id,
        targetStatus: targetWorkStatus,
      });
      setItems(
        movedItems.map((it) =>
          it.id === updated.id ? { ...it, title: updated.title } : it,
        ),
      );
    } else if (currentItem.title !== updated.title) {
      setItems((prev) =>
        prev.map((it) =>
          it.id === updated.id ? { ...it, title: updated.title } : it,
        ),
      );
    }
  };

  const handleDropOnColumn = async (targetStatus: WorkItemStatus) => {
    if (!draggedItemId) return;
    const targetColItems = items.filter((i) => i.status === targetStatus);
    const dropIndex = dragOverItemId
      ? Math.max(
          0,
          targetColItems.findIndex((i) => i.id === dragOverItemId),
        )
      : targetColItems.length;

    const updated = await boardUseCases.moveItem.execute({
      itemId: draggedItemId,
      targetStatus,
      targetIndex: dropIndex,
    });
    setItems(updated);

    setIssueDetailsMap((prev) => {
      const existing = prev[draggedItemId];
      if (!existing) return prev;
      return {
        ...prev,
        [draggedItemId]: {
          ...existing,
          status: mapWorkStatusToModalStatus(targetStatus),
          updatedAgo: "Just now",
        },
      };
    });

    setDraggedItemId(null);
    setDragOverColumn(null);
    setDragOverItemId(null);
  };

  const toggleChecklistItem = (id: string) => {
    setChecklist((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, done: !item.done } : item,
      ),
    );
  };

  const filteredItems = items.filter((item) =>
    item.title.toLowerCase().includes(searchQuery.trim().toLowerCase()),
  );

  const selectedIssue = selectedIssueId
    ? (issueDetailsMap[selectedIssueId] ?? null)
    : null;

  const tabs = [
    { name: "Summary", icon: BarChart3 },
    { name: "Board", icon: Kanban },
    { name: "List", icon: List },
    { name: "Calendar", icon: Calendar },
    { name: "Timeline", icon: GanttChartSquare },
    { name: "Approvals", icon: GitPullRequestDraft },
    { name: "Forms", icon: FileSpreadsheet },
    { name: "Pages", icon: FileText },
    { name: "Attachments", icon: Paperclip },
    { name: "Issues", icon: Paperclip },
  ];

  return (
    <div className="flex min-w-0 flex-1 overflow-hidden">
      <div className="flex min-w-0 flex-1 flex-col overflow-y-auto px-6 pt-5 pb-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-[4px] bg-indigo-100 text-indigo-600 shadow-2xs">
              <Kanban className="h-4 w-4" />
            </div>
            <h1 className="text-xl font-semibold tracking-tight text-slate-900 capitalize">
              {projectTitle}
            </h1>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 rounded-md text-slate-500 transition-transform hover:scale-105 hover:bg-slate-100"
            >
              <Pin className="h-3.5 w-3.5 rotate-45" />
            </Button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="relative w-44">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search board"
                  className="h-8 rounded-[3px] border-slate-300 pl-8 text-[13px] transition-all focus-visible:border-[#2684FF] focus-visible:ring-2 focus-visible:ring-[#2684FF]/20"
                />
              </div>

              <div className="flex -space-x-1.5">
                <Avatar className="h-7 w-7 ring-2 ring-white transition-transform hover:z-10 hover:scale-105">
                  <AvatarFallback className="bg-slate-900 text-[11px] font-semibold text-white">
                    CS
                  </AvatarFallback>
                </Avatar>
                <button
                  type="button"
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-slate-600 ring-2 ring-white transition-all hover:z-10 hover:scale-105 hover:bg-slate-200"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <Button
                variant="ghost"
                size="sm"
                className="h-8 gap-1.5 rounded-[3px] text-[13px] font-medium text-slate-700 hover:bg-slate-100"
              >
                <Share2 className="h-3.5 w-3.5" />
                Share
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 gap-1.5 rounded-[3px] text-[13px] font-medium text-slate-700 hover:bg-slate-100"
              >
                <ListFilter className="h-3.5 w-3.5" />
                Filter
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 rounded-[3px] text-slate-600 hover:bg-slate-100"
              >
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-1 overflow-x-auto border-b border-slate-200">
          {tabs.map(({ name, icon: Icon }) => {
            const isActive = activeTab === name;

            console.log(isActive, name);
            return (
              <button
                key={name}
                type="button"
                onClick={() => setActiveTab(name)}
                className={cn(
                  "relative flex shrink-0 items-center gap-1.5 px-3 py-2 text-[13px] font-medium transition-colors duration-150",
                  isActive
                    ? "text-[#0052CC]"
                    : "text-slate-600 hover:text-slate-900",
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{name}</span>
                {isActive && (
                  <span className="animate-in fade-in-0 slide-in-from-bottom-0.5 absolute right-0 bottom-0 left-0 h-[2.5px] rounded-t-full bg-[#0052CC]" />
                )}
              </button>
            );
          })}
        </div>

        {activeTab === "Summary" ? (
          <ProjectSummaryView
            projectId={projectId}
            projectTitle={projectTitle}
            issues={Object.values(issueDetailsMap)}
            searchQuery={searchQuery}
            onSelectIssue={(issueId) => {
              setSelectedIssueId(issueId);
              setDetailModalOpen(true);
            }}
            onSwitchTab={(tabName) => setActiveTab(tabName)}
            onQuickCreate={() => handleOpenCreate("TODO")}
            onAssignMe={(issueId) => {
              const target = issueDetailsMap[issueId];
              if (!target) return;
              void handleUpdateIssueFromModal({
                ...target,
                assignee: "Sam Lee",
                updatedAgo: "Just now",
              });
            }}
          />
        ) : activeTab === "List" ? (
          <ProjectListView
            rows={buildListRowsFromDetails(issueDetailsMap, searchQuery)}
            searchQuery={searchQuery}
            onSelectIssue={(issueId) => {
              setSelectedIssueId(issueId);
              setDetailModalOpen(true);
            }}
            onQuickCreate={() => handleOpenCreate("TODO")}
          />
        ) : activeTab === "Calendar" ? (
          <ProjectCalendarView
            issues={Object.values(issueDetailsMap)}
            searchQuery={searchQuery}
            onSelectIssue={(issueId) => {
              setSelectedIssueId(issueId);
              setDetailModalOpen(true);
            }}
            onQuickCreate={() => handleOpenCreate("TODO")}
          />
        ) : activeTab === "Timeline" ? (
          <ProjectTimelineView
            issues={Object.values(issueDetailsMap)}
            searchQuery={searchQuery}
            onSelectIssue={(issueId) => {
              setSelectedIssueId(issueId);
              setDetailModalOpen(true);
            }}
            onQuickCreate={() => handleOpenCreate("TODO")}
          />
        ) : activeTab === "Approvals" ? (
          <ProjectApprovalsView
            issues={Object.values(issueDetailsMap)}
            searchQuery={searchQuery}
            onSelectIssue={(issueId) => {
              setSelectedIssueId(issueId);
              setDetailModalOpen(true);
            }}
          />
        ) : activeTab === "Forms" ? (
          <ProjectFormsView
            projectId={projectId}
            searchQuery={searchQuery}
            onPromoteFormToIssue={async (workStatus, detail) => {
              const created = await boardUseCases.createItem.execute({
                projectId,
                title: detail.title,
                status: workStatus,
              });
              const synced: IssueDetailData = { ...detail, id: created.id };
              setItems((prev) => [...prev, created]);
              setIssueDetailsMap((prev) => ({ ...prev, [created.id]: synced }));
            }}
          />
        ) : activeTab === "Pages" ? (
          <ProjectPagesView
            projectTitle={projectTitle}
            searchQuery={searchQuery}
            onCreateIssueFromPage={async (workStatus, detail) => {
              const created = await boardUseCases.createItem.execute({
                projectId,
                title: detail.title,
                status: workStatus,
              });
              const synced: IssueDetailData = { ...detail, id: created.id };
              setItems((prev) => [...prev, created]);
              setIssueDetailsMap((prev) => ({ ...prev, [created.id]: synced }));
            }}
          />
        ) : activeTab === "Attachments" ? (
          <ProjectAttachmentsView
            searchQuery={searchQuery}
            onOpenIssue={(issueId) => {
              const target =
                issueDetailsMap[issueId] ?? Object.values(issueDetailsMap)[0];
              if (target) {
                setSelectedIssueId(target.id);
                setDetailModalOpen(true);
              }
            }}
          />
        ) : activeTab === "Issues" ? (
          <ProjectIssuesHybridView
            projectTitle={projectTitle}
            issues={Object.values(issueDetailsMap)}
            searchQuery={searchQuery}
            onUpdateIssue={handleUpdateIssueFromModal}
            onQuickCreate={() => handleOpenCreate("TODO")}
          />
        ) : activeTab === "Board" ? (
          <>
            {" "}
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
              {DEFAULT_BOARD_COLUMNS.map((col) => {
                const colItems = filteredItems.filter(
                  (i) => i.status === col.key,
                );
                const isColTarget = dragOverColumn === col.key;

                return (
                  <div
                    key={col.key}
                    onDragOver={(e) => {
                      e.preventDefault();
                      if (dragOverColumn !== col.key)
                        setDragOverColumn(col.key);
                    }}
                    onDragLeave={() => {
                      if (dragOverColumn === col.key) setDragOverColumn(null);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      void handleDropOnColumn(col.key);
                    }}
                    className={cn(
                      "flex min-h-[140px] flex-col justify-between rounded-[8px] bg-[#F7F8F9] p-3 transition-all duration-150",
                      isColTarget &&
                        "bg-[#E9F2FF]/60 ring-2 ring-[#2684FF]/60 ring-inset",
                    )}
                  >
                    <div>
                      <div className="flex items-center justify-between px-0.5">
                        <div className="flex items-center gap-2">
                          <GripVertical className="h-4 w-4 text-slate-400" />
                          <Badge
                            variant="secondary"
                            className={cn(
                              "rounded-[4px] px-2 py-0.5 text-[11px] font-bold tracking-wide uppercase",
                              col.key === "CONCEPTING"
                                ? "bg-[#E9F2FF] text-[#0052CC]"
                                : col.badgeClass,
                            )}
                          >
                            {col.label}
                          </Badge>
                          <span className="text-[13px] font-medium text-slate-600">
                            {colItems.length}
                          </span>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 rounded text-slate-600 hover:bg-slate-200/70"
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </div>

                      {colItems.length > 0 && (
                        <div className="mt-3 space-y-2.5">
                          {colItems.map((task, idx) => {
                            const isDragging = draggedItemId === task.id;
                            const isDropTarget = dragOverItemId === task.id;
                            const detail =
                              issueDetailsMap[task.id] ??
                              buildIssueDetailFromWorkItem(task, idx);

                            return (
                              <div
                                key={task.id}
                                draggable
                                onClick={() => handleOpenIssueModal(task, idx)}
                                onDragStart={() => setDraggedItemId(task.id)}
                                onDragOver={(e) => {
                                  e.preventDefault();
                                  if (dragOverItemId !== task.id) {
                                    setDragOverItemId(task.id);
                                  }
                                }}
                                onDragEnd={() => {
                                  setDraggedItemId(null);
                                  setDragOverColumn(null);
                                  setDragOverItemId(null);
                                }}
                                className={cn(
                                  "group/card flex cursor-pointer flex-col gap-3 rounded-[8px] border border-slate-200/90 bg-white p-3.5 shadow-2xs transition-all duration-150 active:cursor-grabbing",
                                  "hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-sm",
                                  isDragging && "scale-[0.98] opacity-40",
                                  isDropTarget &&
                                    !isDragging &&
                                    "border-t-2 border-t-[#2684FF]",
                                )}
                              >
                                <p className="text-[14px] font-medium leading-snug text-slate-800 group-hover/card:text-[#0052CC]">
                                  {task.title}
                                </p>

                                <div>
                                  <span className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#F1F2F4] px-2 py-1 text-[11px] font-bold tracking-wide text-slate-600 uppercase">
                                    <CalendarDays className="h-3.5 w-3.5 text-slate-500" />
                                    {detail.dueDate ?? "25 OCT"}
                                  </span>
                                </div>

                                <div className="flex items-center justify-between pt-0.5">
                                  <div className="flex items-center gap-2">
                                    <span className="flex h-4 w-4 items-center justify-center rounded-[3px] bg-[#4C9AFF] text-white">
                                      <Check className="h-3 w-3 stroke-[3]" />
                                    </span>
                                    <span className="text-[12px] font-medium text-slate-600">
                                      {detail.key}
                                    </span>
                                  </div>

                                  <div className="flex items-center gap-2">
                                    <ChevronUp className="h-4 w-4 stroke-[2.5] text-orange-500" />
                                    <Avatar className="h-6 w-6">
                                      <AvatarFallback className="bg-[#172B4D] text-[10px] font-semibold text-white">
                                        {detail.assignee
                                          ? detail.assignee
                                              .split(" ")
                                              .map((p) => p[0])
                                              .join("")
                                          : "CS"}
                                      </AvatarFallback>
                                    </Avatar>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleOpenCreate(col.key)}
                      className="mt-3 flex w-full items-center gap-2 rounded-[4px] px-1.5 py-1.5 text-left text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-200/60 hover:text-slate-900"
                    >
                      <Plus className="h-4 w-4 text-slate-600" />
                      Create
                    </button>
                  </div>
                );
              })}
            </div>
            {filteredItems.length === 0 && (
              <div className="flex flex-1 flex-col items-center justify-center py-6 text-center">
                <div className="relative mb-4 flex h-36 w-52 items-center justify-center">
                  <div className="h-28 w-40 rounded-2xl bg-[#2684FF] opacity-90 transition-transform duration-300 hover:scale-105" />
                  <div className="absolute inset-x-6 top-4 rounded-md border border-slate-200 bg-white p-2.5 shadow-md">
                    <div className="grid grid-cols-3 gap-1.5">
                      <div className="h-14 rounded bg-slate-100 p-1">
                        <div className="mb-1 h-1.5 w-6 rounded bg-slate-300" />
                        <div className="h-2 w-full rounded bg-white" />
                      </div>
                      <div className="h-14 rounded bg-slate-100 p-1">
                        <div className="mb-1 h-1.5 w-6 rounded bg-blue-300" />
                        <div className="h-2 w-full rounded bg-white" />
                      </div>
                      <div className="h-14 rounded bg-slate-100 p-1">
                        <div className="mb-1 h-1.5 w-6 rounded bg-emerald-400" />
                        <div className="h-2 w-full rounded bg-white" />
                      </div>
                    </div>
                  </div>
                </div>

                <h2 className="text-lg font-semibold text-slate-900">
                  Visualize your work with a board
                </h2>
                <p className="mt-1 max-w-md text-[13px] text-slate-600">
                  Track, organize and prioritize your team&apos;s work. Get
                  started by creating an item for your team.
                </p>
                <Button
                  onClick={() => handleOpenCreate("TODO")}
                  className="mt-4 h-9 rounded-[3px] bg-[#42526E] px-4 text-[13px] font-medium text-white shadow-xs transition-all duration-150 hover:bg-[#253858] active:scale-[0.98]"
                >
                  Create an item
                </Button>
              </div>
            )}
          </>
        ) : (
          <></>
        )}
      </div>

      {quickstartOpen && (
        <QuickstartDrawer
          projectId={projectId}
          onGuideToList={() => setActiveTab("List")}
        />
      )}

      <CreateIssueModal
        open={createOpen}
        onOpenChange={setCreateOpen}
        projectId={projectId}
        projectTitle={projectTitle}
        defaultStatus={newStatus}
        issueNumber={items.length + 1}
        onCreated={async (workStatus, detail) => {
          const created = await boardUseCases.createItem.execute({
            projectId,
            title: detail.title,
            status: workStatus,
          });

          const syncedDetail: IssueDetailData = {
            ...detail,
            id: created.id,
          };

          setItems((prev) => [...prev, created]);
          setIssueDetailsMap((prev) => ({
            ...prev,
            [created.id]: syncedDetail,
          }));
        }}
      />

      <IssueDetailModal
        issue={selectedIssue}
        open={detailModalOpen}
        onOpenChange={setDetailModalOpen}
        onUpdateIssue={handleUpdateIssueFromModal}
      />
    </div>
  );
}

function buildIssueDetailFromWorkItem(
  item: WorkItem,
  index: number,
): IssueDetailData {
  return {
    id: item.id,
    key: `LP-${1 + index}`,
    title: item.title,
    description: "",
    status: mapWorkStatusToModalStatus(item.status),
    assignee: null,
    reporter: "Sam Lee",
    priority: "Highest",
    labels: [],
    dueDate: "25 OCT",
    timeTracking: {
      loggedText: "1w 4d 4h 50m logged",
      remainingText: "1w remaining",
      progressPercent: 72,
      includeChildIssues: true,
    },
    startDate: null,
    category: null,
    team: null,
    createdAgo: "15 minutes ago",
    updatedAgo: "13 minutes ago",
    watchers: 1,
    likes: 0,
    childIssues: [],
    linkedIssues: [],
    activities: [
      {
        id: `created-${item.id}`,
        type: "history",
        actorName: "Sam Lee",
        actorInitials: "SL",
        actorBg: "bg-slate-900",
        timeAgo: "Just now",
        summary: "created the Issue",
      },
    ],
  };
}
