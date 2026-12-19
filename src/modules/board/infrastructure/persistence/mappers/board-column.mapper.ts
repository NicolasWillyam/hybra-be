import { BoardColumn } from '../../../domain/entities/board-column.entity';
import { BoardColumnOrmEntity } from '../entities/board-column.orm-entity';
export class BoardColumnMapper {
  static toDomain(row: BoardColumnOrmEntity): BoardColumn { return BoardColumn.reconstitute({ id: row.id, boardId: row.boardId, name: row.name, statusId: row.statusId, position: row.position, createdAt: row.createdAt, updatedAt: row.updatedAt }); }
  static toOrm(column: BoardColumn): BoardColumnOrmEntity { const row = new BoardColumnOrmEntity(); row.id = column.getId(); row.boardId = column.getBoardId(); row.name = column.getName(); row.statusId = column.getStatusId(); row.position = column.getPosition(); return row; }
}
