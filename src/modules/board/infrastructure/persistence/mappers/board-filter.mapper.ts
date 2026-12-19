import { BoardFilter } from '../../../domain/entities/board-filter.entity';
import { BoardFilterOrmEntity } from '../entities/board-filter.orm-entity';
export class BoardFilterMapper {
  static toDomain(row: BoardFilterOrmEntity): BoardFilter { return BoardFilter.reconstitute({ id: row.id, boardId: row.boardId, name: row.name, query: row.query, isDefault: row.isDefault, createdAt: row.createdAt, updatedAt: row.updatedAt }); }
  static toOrm(filter: BoardFilter): BoardFilterOrmEntity { const row = new BoardFilterOrmEntity(); row.id = filter.getId(); row.boardId = filter.getBoardId(); row.name = filter.getName(); row.query = filter.getQuery(); row.isDefault = filter.getIsDefault(); return row; }
}
