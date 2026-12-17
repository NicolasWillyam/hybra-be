import { Board } from '../../../domain/entities/board.entity';
import { BoardOrmEntity } from '../entities/board.orm-entity';
export class BoardMapper {
  static toDomain(row: BoardOrmEntity): Board { return Board.reconstitute({ id: row.id, projectId: row.projectId, name: row.name, description: row.description, type: row.type, isDefault: row.isDefault, createdBy: row.createdBy, createdAt: row.createdAt, updatedAt: row.updatedAt }); }
  static toOrm(board: Board): BoardOrmEntity { const row = new BoardOrmEntity(); row.id = board.getId(); row.projectId = board.getProjectId(); row.name = board.getName(); row.description = board.getDescription(); row.type = board.getType(); row.isDefault = board.getIsDefault(); row.createdBy = board.getCreatedBy(); return row; }
}
