import { BoardColumnConfig } from "@/domain/board/board-column.entity";
import { IBoardColumnRepository } from "@/domain/board/board-column.repository";

export class GetBoardColumnsUseCase {
  constructor(private readonly repo: IBoardColumnRepository) {}

  execute(projectId: string): Promise<BoardColumnConfig[]> {
    return this.repo.getColumns(projectId);
  }
}

export class SaveBoardColumnsUseCase {
  constructor(private readonly repo: IBoardColumnRepository) {}

  async execute(
    projectId: string,
    columns: BoardColumnConfig[],
  ): Promise<BoardColumnConfig[]> {
    const normalized = columns.map((col, index) => ({
      ...col,
      key: col.key.trim().toUpperCase(),
      label: col.label.trim() || col.key.trim().toUpperCase(),
      order: index,
    }));

    return this.repo.saveColumns(projectId, normalized);
  }
}
