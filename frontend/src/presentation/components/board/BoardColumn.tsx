"use client";

import { Task } from "@/domain/entities/task.entity";
import { AssigneeSummary } from "@/domain/entities/user.entity";
import { TaskStatus } from "@/domain/value-objects/task-status.vo";
import { TASK_STATUS_META } from "@/presentation/strategies/task-visual.strategy";
import { TaskCard } from "./TaskCard";

interface BoardColumnProps {
  status: TaskStatus;
  tasks: Task[];
  assignees: AssigneeSummary[];
  onAssign: (taskId: string, assigneeId: string | null) => void;
  onMoveStatus: (task: Task, status: TaskStatus) => void;
}

export function BoardColumn({ status, tasks, assignees, onAssign, onMoveStatus }: BoardColumnProps) {
  const meta = TASK_STATUS_META[status];

  return (
    <section className="flex min-h-[460px] flex-col rounded-xl bg-slate-100/80 p-3">
      <header className="mb-3 flex items-center justify-between px-1">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">{meta.label}</h3>
        <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs font-semibold text-slate-700">
          {tasks.length}
        </span>
      </header>
      <div className="flex flex-1 flex-col gap-2.5">
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            assignees={assignees}
            onAssign={onAssign}
            onMoveStatus={onMoveStatus}
          />
        ))}
      </div>
    </section>
  );
}
