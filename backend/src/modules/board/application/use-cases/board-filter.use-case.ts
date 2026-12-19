import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { ID_GENERATOR, type IdGenerator } from '../../../../shared/application/ports/id-generator.port';
import { BoardFilter, BoardFilterQuery, BoardFilterField, BoardFilterOperator } from '../../domain/entities/board-filter.entity';
import { BOARD_REPOSITORY, type BoardRepository } from '../../domain/repositories/board.repository';
import { BoardUseCase } from './board.use-case';

const fields: BoardFilterField[] = ['issueTypeId', 'statusId', 'priorityId', 'assigneeId', 'reporterId', 'label', 'sprintId'];
const operators: BoardFilterOperator[] = ['EQ', 'NE', 'IN', 'NOT_IN', 'CONTAINS', 'IS_EMPTY', 'NOT_EMPTY'];
function validate(query: BoardFilterQuery): void {
  if (!query || !['ALL', 'ANY'].includes(query.match) || !Array.isArray(query.conditions) || query.conditions.length > 25) throw new BadRequestException('Invalid board filter query');
  for (const condition of query.conditions) {
    if (!fields.includes(condition.field) || !operators.includes(condition.operator)) throw new BadRequestException('Unsupported board filter field or operator');
    if (condition.operator === 'CONTAINS' && condition.field !== 'label') throw new BadRequestException('CONTAINS is only supported for labels');
    if (['IS_EMPTY', 'NOT_EMPTY'].includes(condition.operator) && !['assigneeId', 'label', 'sprintId'].includes(condition.field)) throw new BadRequestException('This filter field cannot be empty');
    if (['IS_EMPTY', 'NOT_EMPTY'].includes(condition.operator)) continue;
    const listOperator = ['IN', 'NOT_IN'].includes(condition.operator);
    if ((listOperator && (!Array.isArray(condition.value) || condition.value.length === 0 || condition.value.length > 100)) || (!listOperator && (typeof condition.value !== 'string' || condition.value.length > 200))) throw new BadRequestException('Invalid board filter value');
  }
}

@Injectable()
export class BoardFilterUseCase {
  constructor(@Inject(BOARD_REPOSITORY) private readonly boards: BoardRepository, private readonly boardAccess: BoardUseCase, @Inject(ID_GENERATOR) private readonly ids: IdGenerator) {}
  async list(input: { boardId: string; userId: string }) { await this.boardAccess.assertBoardMember(input.boardId, input.userId); return this.boards.listFilters(input.boardId); }
  async create(input: { boardId: string; userId: string; name: string; query: BoardFilterQuery; isDefault?: boolean }) {
    await this.boardAccess.assertBoardAdmin(input.boardId, input.userId); validate(input.query);
    return this.boards.saveFilter(BoardFilter.create({ id: this.ids.generate(), boardId: input.boardId, name: input.name.trim(), query: input.query, isDefault: input.isDefault ?? false }));
  }
  async update(input: { boardId: string; filterId: string; userId: string; name?: string; query?: BoardFilterQuery; isDefault?: boolean }) {
    await this.boardAccess.assertBoardAdmin(input.boardId, input.userId);
    const filter = await this.boards.findFilter(input.boardId, input.filterId);
    if (!filter) throw new NotFoundException('Board filter not found');
    if (input.query) validate(input.query);
    filter.update(input);
    return this.boards.saveFilter(filter);
  }
  async delete(input: { boardId: string; filterId: string; userId: string }) {
    await this.boardAccess.assertBoardAdmin(input.boardId, input.userId);
    if (!(await this.boards.findFilter(input.boardId, input.filterId))) throw new NotFoundException('Board filter not found');
    await this.boards.deleteFilter(input.boardId, input.filterId);
  }
}
