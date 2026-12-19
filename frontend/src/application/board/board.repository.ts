import { WorkItem, WorkItemStatus } from "@/domain/board/work-item";

export interface BoardRepository {
  listByProject(projectId: string): Promise<WorkItem[]>;
  create(input: {
    projectId: string;
    title: string;
    status: WorkItemStatus;
  }): Promise<WorkItem>;
  move(params: {
    itemId: string;
    targetStatus: WorkItemStatus;
    targetIndex?: number;
  }): Promise<WorkItem[]>;
}
