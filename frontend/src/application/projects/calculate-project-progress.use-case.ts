import { Task } from "@/domain/entities/task.entity";
import { TaskStatus } from "@/domain/value-objects/task-status.vo";

export interface ProjectProgressSummary {
  total: number;
  todo: number;
  inProgress: number;
  inReview: number;
  done: number;
  completionRate: number;
}

export class CalculateProjectProgressUseCase {
  execute(tasks: Task[]): ProjectProgressSummary {
    const total = tasks.length;
    const todo = tasks.filter((t) => t.status === TaskStatus.TODO).length;
    const inProgress = tasks.filter((t) => t.status === TaskStatus.IN_PROGRESS).length;
    const inReview = tasks.filter((t) => t.status === TaskStatus.IN_REVIEW).length;
    const done = tasks.filter((t) => t.status === TaskStatus.DONE).length;
    const completionRate = total === 0 ? 0 : Math.round((done / total) * 100);

    return { total, todo, inProgress, inReview, done, completionRate };
  }
}
