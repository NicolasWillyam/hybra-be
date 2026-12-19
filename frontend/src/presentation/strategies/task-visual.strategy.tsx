import { TaskType } from "@/domain/entities/task.entity";
import { TaskPriority } from "@/domain/value-objects/task-priority.vo";
import { TaskStatus } from "@/domain/value-objects/task-status.vo";

export const TASK_STATUS_META: Record<TaskStatus, { label: string; badgeClass: string }> = {
  [TaskStatus.TODO]: { label: "To Do", badgeClass: "bg-slate-100 text-slate-700" },
  [TaskStatus.IN_PROGRESS]: { label: "In Progress", badgeClass: "bg-blue-100 text-blue-700" },
  [TaskStatus.IN_REVIEW]: { label: "In Review", badgeClass: "bg-amber-100 text-amber-700" },
  [TaskStatus.DONE]: { label: "Done", badgeClass: "bg-emerald-100 text-emerald-700" },
};

export const TASK_PRIORITY_META: Record<TaskPriority, { label: string; colorClass: string }> = {
  [TaskPriority.LOW]: { label: "Low", colorClass: "text-slate-500" },
  [TaskPriority.MEDIUM]: { label: "Medium", colorClass: "text-sky-600" },
  [TaskPriority.HIGH]: { label: "High", colorClass: "text-orange-600" },
  [TaskPriority.URGENT]: { label: "Urgent", colorClass: "text-red-600 font-semibold" },
};

export const TASK_TYPE_META: Record<TaskType, { label: string; badgeClass: string }> = {
  TASK: { label: "Task", badgeClass: "bg-sky-50 text-sky-700 border-sky-200" },
  BUG: { label: "Bug", badgeClass: "bg-rose-50 text-rose-700 border-rose-200" },
  STORY: { label: "Story", badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200" },
};
