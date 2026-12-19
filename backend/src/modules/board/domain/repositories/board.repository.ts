import { Board } from '../entities/board.entity';
import { BoardColumn } from '../entities/board-column.entity';
import { BoardFilter } from '../entities/board-filter.entity';

export const BOARD_REPOSITORY = Symbol('BOARD_REPOSITORY');
export interface BoardRepository {
  findBoard(id: string): Promise<Board | null>;
  findBoardsByProject(projectId: string): Promise<Board[]>;
  saveBoard(board: Board): Promise<Board>;
  deleteBoard(id: string): Promise<void>;
  findColumn(boardId: string, id: string): Promise<BoardColumn | null>;
  listColumns(boardId: string): Promise<BoardColumn[]>;
  saveColumn(column: BoardColumn): Promise<BoardColumn>;
  deleteColumn(boardId: string, id: string): Promise<void>;
  statusBelongsToProject(statusId: string, projectId: string): Promise<boolean>;
  reorderColumns(boardId: string, ids: string[]): Promise<void>;
  findFilter(boardId: string, id: string): Promise<BoardFilter | null>;
  listFilters(boardId: string): Promise<BoardFilter[]>;
  saveFilter(filter: BoardFilter): Promise<BoardFilter>;
  deleteFilter(boardId: string, id: string): Promise<void>;
}
