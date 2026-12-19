"use client";

import { useState } from "react";
import { TaskStatus } from "@/domain/value-objects/task-status.vo";
import { useBoardTasks } from "@/presentation/hooks/useBoardTasks";
import { ProgressBar } from "../task/ProgressBar";
import { Button } from "../ui/Button";
import { Select } from "../ui/Select";
import { BoardColumn } from "./BoardColumn";
import { TaskCreateModal } from "./TaskCreateModal";

const COLUMNS: TaskStatus[] = [
  TaskStatus.TODO,
  TaskStatus.IN_PROGRESS,
  TaskStatus.IN_REVIEW,
  TaskStatus.DONE,
];

export function BoardView({ projectId }: { projectId: string }) {
  const {
    tasks,
    assignees,
    filters,
    setFilters,
    progress,
    isLoading,
    error,
    createTask,
    assignTask,
    moveTaskStatus,
  } = useBoardTasks(projectId);

  const [createOpen, setCreateOpen] = useState(false);

  if (isLoading) return <div className="p-6 text-sm text-slate-500">Đang tải bảng công việc...</div>;
  if (error) return <div className="p-6 text-sm text-red-600">{error}</div>;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="search"
            placeholder="Tìm theo mã hoặc tiêu đề..."
            value={filters.search ?? ""}
            onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value || undefined }))}
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm"
          />
          <Select
            value={filters.assigneeId ?? ""}
            onChange={(e) => setFilters((f) => ({ ...f, assigneeId: e.target.value || undefined }))}
          >
            <option value="">Tất cả thành viên</option>
            {assignees.map((a) => (
              <option key={a.id} value={a.id}>
                {a.fullName}
              </option>
            ))}
          </Select>
        </div>
        <Button onClick={() => setCreateOpen(true)}>+ Tạo task</Button>
      </div>

      <ProgressBar progress={progress} />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {COLUMNS.map((status) => (
          <BoardColumn
            key={status}
            status={status}
            tasks={tasks.filter((t) => t.status === status)}
            assignees={assignees}
            onAssign={assignTask}
            onMoveStatus={moveTaskStatus}
          />
        ))}
      </div>

      <TaskCreateModal
        open={createOpen}
        assignees={assignees}
        onClose={() => setCreateOpen(false)}
        onSubmit={createTask}
      />
    </div>
  );
}
