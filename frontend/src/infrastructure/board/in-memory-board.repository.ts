import { BoardRepository } from "@/application/board/board.repository";
import { WorkItem, WorkItemStatus } from "@/domain/board/work-item";

export class InMemoryBoardRepository implements BoardRepository {
  private items: WorkItem[] = [];

  async listByProject(projectId: string): Promise<WorkItem[]> {
    return this.items
      .filter((i) => i.projectId === projectId)
      .sort((a, b) => a.order - b.order);
  }

  async create(input: {
    projectId: string;
    title: string;
    status: WorkItemStatus;
  }): Promise<WorkItem> {
    const sameColCount = this.items.filter(
      (i) => i.projectId === input.projectId && i.status === input.status,
    ).length;

    const created: WorkItem = {
      id: crypto.randomUUID(),
      projectId: input.projectId,
      title: input.title,
      status: input.status,
      order: sameColCount,
    };

    this.items = [...this.items, created];
    return created;
  }

  async move(params: {
    itemId: string;
    targetStatus: WorkItemStatus;
    targetIndex?: number;
  }): Promise<WorkItem[]> {
    const current = this.items.find((i) => i.id === params.itemId);
    if (!current) return this.items;

    const projectId = current.projectId;
    const projectItems = this.items.filter((i) => i.projectId === projectId);
    const otherProjectItems = this.items.filter(
      (i) => i.projectId !== projectId,
    );

    const remaining = projectItems.filter((i) => i.id !== params.itemId);
    const updatedItem: WorkItem = { ...current, status: params.targetStatus };

    const targetList = remaining
      .filter((i) => i.status === params.targetStatus)
      .sort((a, b) => a.order - b.order);

    const insertAt =
      params.targetIndex !== undefined
        ? Math.max(0, Math.min(params.targetIndex, targetList.length))
        : targetList.length;

    targetList.splice(insertAt, 0, updatedItem);

    const reindexedTarget = targetList.map((item, idx) => ({
      ...item,
      order: idx,
    }));

    const untouched = remaining
      .filter((i) => i.status !== params.targetStatus)
      .map((item) => ({ ...item }));

    const nextProjectItems = [...untouched, ...reindexedTarget];
    this.items = [...otherProjectItems, ...nextProjectItems];

    return nextProjectItems.sort((a, b) => a.order - b.order);
  }
}
