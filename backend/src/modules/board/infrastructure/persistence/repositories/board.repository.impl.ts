import { ConflictException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { Board } from '../../../domain/entities/board.entity';
import { BoardColumn } from '../../../domain/entities/board-column.entity';
import { BoardFilter } from '../../../domain/entities/board-filter.entity';
import { BoardRepository } from '../../../domain/repositories/board.repository';
import { BoardOrmEntity } from '../entities/board.orm-entity';
import { BoardColumnOrmEntity } from '../entities/board-column.orm-entity';
import { BoardFilterOrmEntity } from '../entities/board-filter.orm-entity';
import { BoardMapper } from '../mappers/board.mapper';
import { BoardColumnMapper } from '../mappers/board-column.mapper';
import { BoardFilterMapper } from '../mappers/board-filter.mapper';

export class BoardRepositoryImpl implements BoardRepository {
  constructor(private readonly dataSource: DataSource) {}

  async findBoard(id: string): Promise<Board | null> {
    const row = await this.dataSource.getRepository(BoardOrmEntity).findOneBy({ id });
    return row ? BoardMapper.toDomain(row) : null;
  }
  async findBoardsByProject(projectId: string): Promise<Board[]> {
    const rows = await this.dataSource.getRepository(BoardOrmEntity).find({ where: { projectId }, order: { createdAt: 'ASC' } });
    return rows.map(BoardMapper.toDomain);
  }
  async saveBoard(board: Board): Promise<Board> {
    try {
      const row = await this.dataSource.transaction(async (manager) => {
        const repo = manager.getRepository(BoardOrmEntity);
        if (board.getIsDefault()) await repo.createQueryBuilder().update().set({ isDefault: false }).where('project_id = :projectId AND type = :type AND id <> :id', { projectId: board.getProjectId(), type: board.getType(), id: board.getId() }).execute();
        return repo.save(BoardMapper.toOrm(board));
      });
      return BoardMapper.toDomain(row);
    }
    catch (error) { if (this.isUniqueViolation(error)) throw new ConflictException('A default board of this type already exists for the project'); throw error; }
  }
  async deleteBoard(id: string): Promise<void> {
    try { await this.dataSource.getRepository(BoardOrmEntity).delete({ id }); }
    catch (error) { if (this.isForeignKeyViolation(error)) throw new ConflictException('Board cannot be deleted while it has dependent sprints'); throw error; }
  }
  async findColumn(boardId: string, id: string): Promise<BoardColumn | null> {
    const row = await this.dataSource.getRepository(BoardColumnOrmEntity).findOneBy({ id, boardId });
    return row ? BoardColumnMapper.toDomain(row) : null;
  }
  async listColumns(boardId: string): Promise<BoardColumn[]> {
    const rows = await this.dataSource.getRepository(BoardColumnOrmEntity).find({ where: { boardId }, order: { position: 'ASC' } });
    return rows.map(BoardColumnMapper.toDomain);
  }
  async saveColumn(column: BoardColumn): Promise<BoardColumn> {
    try { const row = await this.dataSource.getRepository(BoardColumnOrmEntity).save(BoardColumnMapper.toOrm(column)); return BoardColumnMapper.toDomain(row); }
    catch (error) { if (this.isUniqueViolation(error)) throw new ConflictException('Column status or position is already used on this board'); throw error; }
  }
  async deleteColumn(boardId: string, id: string): Promise<void> { await this.dataSource.getRepository(BoardColumnOrmEntity).delete({ boardId, id }); }
  async statusBelongsToProject(statusId: string, projectId: string): Promise<boolean> {
    const rows: Array<{ id: string }> = await this.dataSource.query('SELECT id FROM issue_statuses WHERE id = $1 AND project_id = $2 LIMIT 1', [statusId, projectId]);
    return rows.length > 0;
  }
  async reorderColumns(boardId: string, ids: string[]): Promise<void> {
    await this.dataSource.transaction(async (manager) => {
      const repo = manager.getRepository(BoardColumnOrmEntity);
      await manager.query('SELECT id FROM boards WHERE id = $1 FOR UPDATE', [boardId]);
      const current = await repo.find({ where: { boardId } });
      if (current.length !== ids.length || new Set(ids).size !== ids.length || current.some((column) => !ids.includes(column.id))) throw new ConflictException('Reorder must contain every board column exactly once');
      await repo.createQueryBuilder().update().set({ position: () => 'position + 1000000' }).where('board_id = :boardId', { boardId }).execute();
      for (let position = 0; position < ids.length; position++) await repo.update({ id: ids[position], boardId }, { position });
    });
  }
  async findFilter(boardId: string, id: string): Promise<BoardFilter | null> {
    const row = await this.dataSource.getRepository(BoardFilterOrmEntity).findOneBy({ id, boardId });
    return row ? BoardFilterMapper.toDomain(row) : null;
  }
  async listFilters(boardId: string): Promise<BoardFilter[]> {
    const rows = await this.dataSource.getRepository(BoardFilterOrmEntity).find({ where: { boardId }, order: { createdAt: 'ASC' } });
    return rows.map(BoardFilterMapper.toDomain);
  }
  async saveFilter(filter: BoardFilter): Promise<BoardFilter> {
    const row = await this.dataSource.getRepository(BoardFilterOrmEntity).save(BoardFilterMapper.toOrm(filter));
    return BoardFilterMapper.toDomain(row);
  }
  async deleteFilter(boardId: string, id: string): Promise<void> { await this.dataSource.getRepository(BoardFilterOrmEntity).delete({ boardId, id }); }

  private isUniqueViolation(error: unknown): boolean { return typeof error === 'object' && error !== null && 'code' in error && error.code === '23505'; }
  private isForeignKeyViolation(error: unknown): boolean { return typeof error === 'object' && error !== null && 'code' in error && error.code === '23503'; }
}
