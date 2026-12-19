import { DomainError } from "@/domain/errors/domain.error";
import { CreateTaskInput, TaskRepository } from "@/domain/repositories/task.repository";
import { TaskPriority } from "@/domain/value-objects/task-priority.vo";

export class CreateTaskUseCase {
  constructor(private readonly taskRepository: TaskRepository) {}

  execute(input: CreateTaskInput) {
    if (!input.title.trim()) {
      throw new DomainError("Task title is required", "TASK_TITLE_REQUIRED");
    }
    return this.taskRepository.createTask({
      ...input,
      title: input.title.trim(),
      type: input.type ?? "TASK",
      priority: input.priority ?? TaskPriority.MEDIUM,
    });
  }
}
