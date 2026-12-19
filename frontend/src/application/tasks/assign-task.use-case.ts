import { TaskRepository } from "@/domain/repositories/task.repository";

export class AssignTaskUseCase {
  constructor(private readonly taskRepository: TaskRepository) {}

  execute(taskId: string, assigneeId: string | null) {
    return this.taskRepository.updateTask(taskId, { assigneeId });
  }
}
