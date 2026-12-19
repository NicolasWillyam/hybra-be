import { TaskPriority } from "../value-objects/task-priority.vo";
import { TaskStatus } from "../value-objects/task-status.vo";

export type TaskType = "TASK" | "BUG" | "STORY";

export interface Task {
  id: string;
  key: string;
  projectId: string;
  title: string;
  description?: string;
  type: TaskType;
  status: TaskStatus;
  priority: TaskPriority;
  assigneeId?: string | null;
  reporterId: string;
  dueDate?: string | null;
  order: number;
  createdAt: string;
  updatedAt: string;
}
