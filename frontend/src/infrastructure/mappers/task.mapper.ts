import { Task, TaskType } from "@/domain/entities/task.entity";
import { TaskPriority } from "@/domain/value-objects/task-priority.vo";
import { TaskStatus } from "@/domain/value-objects/task-status.vo";

export class TaskMapper {
  static toDomain(dto: Record<string, unknown>): Task {
    return {
      id: String(dto.id),
      key: String(dto.key ?? `HPRO-${String(dto.id).slice(0, 4)}`),
      projectId: String(dto.projectId ?? ""),
      title: String(dto.title ?? ""),
      description: dto.description ? String(dto.description) : undefined,
      type: (dto.type as TaskType) ?? "TASK",
      status: (dto.status as TaskStatus) ?? TaskStatus.TODO,
      priority: (dto.priority as TaskPriority) ?? TaskPriority.MEDIUM,
      assigneeId: dto.assigneeId ? String(dto.assigneeId) : null,
      reporterId: String(dto.reporterId ?? ""),
      dueDate: dto.dueDate ? String(dto.dueDate) : null,
      order: typeof dto.order === "number" ? dto.order : 0,
      createdAt: String(dto.createdAt ?? new Date().toISOString()),
      updatedAt: String(dto.updatedAt ?? new Date().toISOString()),
    };
  }
}
