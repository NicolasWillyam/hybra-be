"use client";

import * as React from "react";
import {
  Calendar,
  CheckSquare,
  Columns3,
  FileText,
  Filter,
  GitBranch,
  GanttChart,
  GripVertical,
  ListTodo,
  MoreHorizontal,
  Paperclip,
  Plus,
  Search,
  Settings,
  Share2,
  Star,
  UserPlus,
} from "lucide-react";
import { Project } from "@/domain/entities/project.entity";
import { Task } from "@/domain/entities/task.entity";
import { AssigneeSummary } from "@/domain/entities/user.entity";
import { CreateTaskInput } from "@/domain/repositories/task.repository";
import { TaskPriority } from "@/domain/value-objects/task-priority.vo";
import { TaskStatus } from "@/domain/value-objects/task-status.vo";
import { Button } from "@/presentation/components/ui/button";
import { Input } from "@/presentation/components/ui/input";
import { Modal } from "@/presentation/components/ui/Modal";
import { Select } from "@/presentation/components/ui/Select";
import { AssigneePicker } from "@/presentation/components/task/AssigneePicker";
import { ProjectLeftSidebar } from "./ProjectLeftSidebar";
import { QuickstartDrawer } from "./QuickstartDrawer";
import { WorkspaceTopNav } from "./WorkspaceTopNav";

const TABS = [
  { id: "summary", label: "Summary", icon: FileText },
  { id: "board", label: "Board", icon: Columns3 },
  { id: "list", label: "List", icon: ListTodo },
  { id: "calendar", label: "Calendar", icon: Calendar },
  { id: "timeline", label: "Timeline", icon: GanttChart },
  { id: "approvals", label: "Approvals", icon: CheckSquare },
  { id: "forms", label: "Forms", icon: FileText },
  { id: "pages", label: "Pages", icon: GitBranch },
  { id: "attachments", label: "Attachments", icon: Paperclip },
] as const;

const BOARD_COLUMNS = [
  {
    status: TaskStatus.TODO,
    label: "TO DO",
    badgeStyle: "bg-[#dcdfe4] text-[#44546f]",
  },
  {
    status: TaskStatus.IN_PROGRESS,
    label: "CONCEPTING",
    badgeStyle: "bg-[#cce0ff] text-[#0055cc]",
  },
  {
    status: TaskStatus.IN_REVIEW,
    label: "DESIGN",
    badgeStyle: "bg-[#e9f2ff] text-[#0c66e4]",
  },
  {
    status: TaskStatus.DONE,
    label: "DONE",
    badgeStyle: "bg-[#baf3db] text-[#1f845a]",
  },
];

interface ProjectBoardHomeViewProps {
  project: Project;
  projects: Project[];
  tasks: Task[];
  assignees: AssigneeSummary[];
  userName?: string;
  onSelectProject: (id: string) => void;
  onNewProjectClick: () => void;
  onCreateTask: (
    input: Omit<CreateTaskInput, "projectId">,
    initialStatus?: TaskStatus,
  ) => Promise<void>;
  onAssignTask: (taskId: string, assigneeId: string | null) => Promise<void>;
  onMoveTask: (task: Task, nextStatus: TaskStatus) => Promise<void>;
}

export function ProjectBoardHomeView({
  project,
  projects,
  tasks,
  assignees,
  userName,
  onSelectProject,
  onNewProjectClick,
  onCreateTask,
  onAssignTask,
  onMoveTask,
}: ProjectBoardHomeViewProps) {
  const [activeTab, setActiveTab] = React.useState<string>("board");
  const [search, setSearch] = React.useState("");
  const [assigneeFilter, setAssigneeFilter] = React.useState("");
  const [starred, setStarred] = React.useState(false);
  const [modalOpen, setModalOpen] = React.useState(false);
  const [defaultStatus, setDefaultStatus] = React.useState<TaskStatus>(
    TaskStatus.TODO,
  );
  const [title, setTitle] = React.useState("");
  const [assigneeId, setAssigneeId] = React.useState<string | null>(null);
  const [priority, setPriority] = React.useState<TaskPriority>(
    TaskPriority.MEDIUM,
  );
  const [creating, setCreating] = React.useState(false);

  const filtered = React.useMemo(() => {
    return tasks.filter((t) => {
      if (assigneeFilter && t.assigneeId !== assigneeFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        if (
          !t.title.toLowerCase().includes(q) &&
          !t.key.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [tasks, assigneeFilter, search]);

  const openCreateModal = (status: TaskStatus = TaskStatus.TODO) => {
    setDefaultStatus(status);
    setModalOpen(true);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setCreating(true);
    try {
      await onCreateTask(
        { title: title.trim(), assigneeId, priority },
        defaultStatus,
      );
      setTitle("");
      setAssigneeId(null);
      setModalOpen(false);
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#172b4d]">
      <WorkspaceTopNav
        userName={userName}
        onCreateClick={() => openCreateModal(TaskStatus.TODO)}
        searchQuery={search}
        onSearchChange={setSearch}
      />

      <div className="flex flex-1">
        <ProjectLeftSidebar
          projects={projects}
          activeProjectId={project.id}
          onSelectProject={onSelectProject}
          onNewProjectClick={onNewProjectClick}
        />

        <main className="flex min-w-0 flex-1 flex-col bg-white px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-7 w-7 items-center justify-center rounded bg-[#f3f0ff] text-base">
                🌦️
              </div>
              <h1 className="text-lg font-semibold text-[#172b4d]">
                {project.name}
              </h1>
              <button
                type="button"
                onClick={() => setStarred((s) => !s)}
                aria-label="Star project"
                className="text-[#626f86] hover:text-[#f5cd47] cursor-pointer"
              >
                <Star
                  className={`h-4 w-4 ${starred ? "fill-[#f5cd47] text-[#f5cd47]" : ""}`}
                />
              </button>
            </div>

            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-[3px] px-2.5 py-1.5 text-xs font-medium text-[#44546f] hover:bg-[#f1f2f4] cursor-pointer"
            >
              <Settings className="h-3.5 w-3.5" />
              <span>Project settings</span>
            </button>
          </div>

          <div className="mt-3 flex items-center gap-1 overflow-x-auto border-b border-[#dcdfe4]">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 border-b-2 px-2.5 py-2 text-xs font-medium transition cursor-pointer ${
                    isActive
                      ? "border-[#0c66e4] text-[#0c66e4]"
                      : "border-transparent text-[#44546f] hover:text-[#172b4d]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#626f86]" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search board"
                  className="h-8 w-44 rounded-[3px] border border-[#8590a2] bg-white pr-2.5 pl-8 text-xs text-[#172b4d] placeholder:text-[#626f86] focus:border-[#0c66e4] focus:outline-none"
                />
              </div>

              <div className="flex items-center -space-x-1.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#172b4d] text-[10px] font-bold text-white ring-2 ring-white">
                  HP
                </span>
                <button
                  type="button"
                  onClick={() => setAssigneeFilter("")}
                  aria-label="Add people"
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-[#f1f2f4] text-[#44546f] ring-2 ring-white hover:bg-[#dcdfe4] cursor-pointer"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <button
                type="button"
                className="inline-flex h-8 items-center gap-1.5 rounded-[3px] px-2.5 font-medium text-[#44546f] hover:bg-[#f1f2f4] cursor-pointer"
              >
                <Share2 className="h-3.5 w-3.5" />
                <span>Share</span>
              </button>

              <div className="inline-flex h-8 items-center gap-1 rounded-[3px] px-2 font-medium text-[#44546f] hover:bg-[#f1f2f4]">
                <Filter className="h-3.5 w-3.5" />
                <select
                  aria-label="Filter by assignee"
                  value={assigneeFilter}
                  onChange={(e) => setAssigneeFilter(e.target.value)}
                  className="bg-transparent text-xs font-medium text-[#44546f] focus:outline-none cursor-pointer"
                >
                  <option value="">Filter</option>
                  {assignees.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.fullName}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                className="inline-flex h-8 items-center gap-1.5 rounded-[3px] px-2.5 font-medium text-[#44546f] hover:bg-[#f1f2f4] cursor-pointer"
              >
                <span>Group by: Status</span>
              </button>

              <button
                type="button"
                aria-label="More options"
                className="flex h-8 w-8 items-center justify-center rounded-[3px] text-[#44546f] hover:bg-[#f1f2f4] cursor-pointer"
              >
                <MoreHorizontal className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
            {BOARD_COLUMNS.map((col) => {
              const colTasks = filtered.filter((t) => t.status === col.status);
              return (
                <div
                  key={col.status}
                  className="flex min-h-[150px] flex-col rounded-lg bg-[#f7f8f9] p-3"
                >
                  <div className="mb-2.5 flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <GripVertical className="h-3.5 w-3.5 text-[#8590a2]" />
                      <span
                        className={`rounded-[3px] px-1.5 py-0.5 text-[11px] font-bold uppercase ${col.badgeStyle}`}
                      >
                        {col.label}
                      </span>
                      <span className="text-xs font-medium text-[#626f86]">
                        {colTasks.length}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => openCreateModal(col.status)}
                      className="rounded p-1 text-[#44546f] hover:bg-[#e9ecef] cursor-pointer"
                    >
                      <MoreHorizontal className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="space-y-2">
                    {colTasks.map((task) => (
                      <div
                        key={task.id}
                        className="rounded-md border border-[#dcdfe4] bg-white p-2.5 shadow-2xs"
                      >
                        <div className="flex items-center justify-between text-[11px] text-[#626f86]">
                          <span className="font-semibold text-[#0c66e4]">
                            {task.key}
                          </span>
                          <select
                            aria-label="Change status"
                            value={task.status}
                            onChange={(e) =>
                              onMoveTask(task, e.target.value as TaskStatus)
                            }
                            className="rounded border border-[#dcdfe4] bg-[#f7f8f9] px-1.5 py-0.5 text-[10px] font-medium text-[#172b4d]"
                          >
                            {BOARD_COLUMNS.map((c) => (
                              <option key={c.status} value={c.status}>
                                {c.label}
                              </option>
                            ))}
                          </select>
                        </div>
                        <p className="mt-1.5 text-xs font-medium text-[#172b4d]">
                          {task.title}
                        </p>
                        <div className="mt-2">
                          <AssigneePicker
                            assignees={assignees}
                            value={task.assigneeId}
                            onChange={(id) => onAssignTask(task.id, id)}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => openCreateModal(col.status)}
                    className="mt-2.5 inline-flex w-full items-center gap-1.5 rounded-[3px] px-1.5 py-1.5 text-xs font-medium text-[#44546f] hover:bg-[#e9ecef] cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Create</span>
                  </button>
                </div>
              );
            })}
          </div>

          {filtered.length === 0 && (
            <div className="mt-10 flex flex-col items-center justify-center py-6 text-center">
              <div className="relative flex h-36 w-52 items-center justify-center">
                <div className="h-28 w-28 rounded-full bg-[#e9f2ff]" />
                <div className="relative z-10 w-36 rounded-md border border-[#dcdfe4] bg-white p-2.5 shadow-xs">
                  <div className="mb-2 flex gap-1.5">
                    <span className="h-14 flex-1 rounded bg-[#f1f2f4]" />
                    <span className="h-14 flex-1 rounded bg-[#e9f2ff]" />
                    <span className="h-14 flex-1 rounded bg-[#baf3db]" />
                  </div>
                </div>
              </div>

              <h2 className="mt-2 text-sm font-bold text-[#172b4d]">
                Visualize your work with a board
              </h2>
              <p className="mt-1 max-w-sm text-xs leading-relaxed text-[#626f86]">
                Track, organize and prioritize your team&apos;s work. Get
                started by creating an item for your team.
              </p>
              <Button
                type="button"
                variant="outline"
                onClick={() => openCreateModal(TaskStatus.TODO)}
                className="mt-4 h-8 px-3.5 text-xs font-semibold"
              >
                Create an item
              </Button>
            </div>
          )}

          <div className="mt-auto flex justify-end pt-6">
            <div className="flex items-center gap-1 rounded-[3px] border border-[#0c66e4] bg-white p-1">
              <span className="h-5 w-2.5 rounded-[1px] bg-[#0c66e4]" />
              <span className="h-5 w-2.5 rounded-[1px] bg-[#dcdfe4]" />
              <span className="h-5 w-2.5 rounded-[1px] bg-[#dcdfe4]" />
            </div>
          </div>
        </main>

        {/* <QuickstartDrawer /> */}
      </div>

      <Modal
        open={modalOpen}
        title="Create work item"
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#44546f]">
              Summary
            </label>
            <Input
              required
              placeholder="What needs to be done?"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#44546f]">
                Assignee
              </label>
              <AssigneePicker
                assignees={assignees}
                value={assigneeId}
                onChange={setAssigneeId}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#44546f]">
                Priority
              </label>
              <Select
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
              >
                {Object.values(TaskPriority).map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={creating}>
              {creating ? "Creating..." : "Create"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
