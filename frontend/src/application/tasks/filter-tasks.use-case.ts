import { Task } from "@/domain/entities/task.entity";
import { TaskPriority } from "@/domain/value-objects/task-priority.vo";
import { TaskStatus } from "@/domain/value-objects/task-status.vo";

export interface TaskFilterCriteria {
  search?: string;
  assigneeId?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
}

export class FilterTasksUseCase {
  execute(tasks: Task[], criteria: TaskFilterCriteria): Task[] {
    return tasks.filter((task) => {
      if (criteria.assigneeId && task.assigneeId !== criteria.assigneeId) return false;
      if (criteria.status && task.status !== criteria.status) return false;
      if (criteria.priority && task.priority !== criteria.priority) return false;
      if (criteria.search) {
        const q = criteria.search.toLowerCase();
        const matchTitle = task.title.toLowerCase().includes(q);
        const matchKey = task.key.toLowerCase().includes(q);
        if (!matchTitle && !matchKey) return false;
      }
      return true;
    });
  }
}
