import { WorkItem, WorkItemStatus } from "@/domain/board/work-item";
import { BoardRepository } from "./board.repository";

export class GetBoardUseCase {
  constructor(private readonly repo: BoardRepository) {}

  execute(projectId: string): Promise<WorkItem[]> {
    return this.repo.listByProject(projectId);
  }
}

export class CreateWorkItemUseCase {
  constructor(private readonly repo: BoardRepository) {}

  execute(input: {
    projectId: string;
    title: string;
    status: WorkItemStatus;
  }): Promise<WorkItem> {
    const trimmed = input.title.trim();
    if (!trimmed) {
      throw new Error("Summary is required");
    }
    return this.repo.create({ ...input, title: trimmed });
  }
}

export class MoveWorkItemUseCase {
  constructor(private readonly repo: BoardRepository) {}

  execute(params: {
    itemId: string;
    targetStatus: WorkItemStatus;
    targetIndex?: number;
  }): Promise<WorkItem[]> {
    return this.repo.move(params);
  }
}
