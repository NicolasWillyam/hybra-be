import { Task } from "@/domain/entities/task.entity";
import { InvalidStatusTransitionError } from "@/domain/errors/domain.error";
import { TaskRepository } from "@/domain/repositories/task.repository";
import { canTransitionTaskStatus, TaskStatus } from "@/domain/value-objects/task-status.vo";

export class MoveTaskStatusUseCase {
  constructor(private readonly taskRepository: TaskRepository) {}

  async execute(task: Task, nextStatus: TaskStatus, nextOrder?: number): Promise<Task> {
    if (!canTransitionTaskStatus(task.status, nextStatus)) {
      throw new InvalidStatusTransitionError(task.status, nextStatus);
    }
    return this.taskRepository.updateTask(task.id, {
      status: nextStatus,
      ...(typeof nextOrder === "number" ? { order: nextOrder } : {}),
    });
  }
}
