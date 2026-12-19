import { BoardColumnConfig } from "./board-column.entity";

export interface IBoardColumnRepository {
  getColumns(projectId: string): Promise<BoardColumnConfig[]>;
  saveColumns(
    projectId: string,
    columns: BoardColumnConfig[],
  ): Promise<BoardColumnConfig[]>;
}
