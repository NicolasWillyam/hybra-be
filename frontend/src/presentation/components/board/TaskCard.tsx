"use client";

import { Task } from "@/domain/entities/task.entity";
import { AssigneeSummary } from "@/domain/entities/user.entity";
import { TaskStatus } from "@/domain/value-objects/task-status.vo";
import { TASK_PRIORITY_META, TASK_TYPE_META } from "@/presentation/strategies/task-visual.strategy";
import { AssigneePicker } from "../task/AssigneePicker";
import { Badge } from "../ui/Badge";
import { Select } from "../ui/Select";

interface TaskCardProps {
  task: Task;
  assignees: AssigneeSummary[];
  onAssign: (taskId: string, assigneeId: string | null) => void;
  onMoveStatus: (task: Task, status: TaskStatus) => void;
}

export function TaskCard({ task, assignees, onAssign, onMoveStatus }: TaskCardProps) {
  const typeMeta = TASK_TYPE_META[task.type];
  const priorityMeta = TASK_PRIORITY_META[task.priority];

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm transition hover:border-blue-300">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-slate-500">{task.key}</span>
        <Badge className={`border ${typeMeta.badgeClass}`}>{typeMeta.label}</Badge>
      </div>
      <p className="mb-3 text-sm font-medium text-slate-900">{task.title}</p>
      <div className="mb-2 flex items-center justify-between text-xs">
        <span className={priorityMeta.colorClass}>Priority: {priorityMeta.label}</span>
        <Select
          value={task.status}
          onChange={(e) => onMoveStatus(task, e.target.value as TaskStatus)}
          className="py-1 text-xs"
        >
          {Object.values(TaskStatus).map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </Select>
      </div>
      <div className="pt-1">
        <AssigneePicker
          assignees={assignees}
          value={task.assigneeId}
          onChange={(assigneeId) => onAssign(task.id, assigneeId)}
        />
      </div>
    </div>
  );
}
