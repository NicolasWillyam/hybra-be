export type BoardFilterField = 'issueTypeId' | 'statusId' | 'priorityId' | 'assigneeId' | 'reporterId' | 'label' | 'sprintId';
export type BoardFilterOperator = 'EQ' | 'NE' | 'IN' | 'NOT_IN' | 'CONTAINS' | 'IS_EMPTY' | 'NOT_EMPTY';
export interface BoardFilterCondition { field: BoardFilterField; operator: BoardFilterOperator; value?: string | string[]; }
export interface BoardFilterQuery { conditions: BoardFilterCondition[]; match: 'ALL' | 'ANY'; }
export interface BoardFilterProps {
  id: string; boardId: string; name: string; query: BoardFilterQuery; isDefault: boolean; createdAt?: Date; updatedAt?: Date;
}
export class BoardFilter {
  private constructor(private readonly props: BoardFilterProps) {}
  static create(props: Omit<BoardFilterProps, 'createdAt' | 'updatedAt'>): BoardFilter { return new BoardFilter(props); }
  static reconstitute(props: BoardFilterProps): BoardFilter { return new BoardFilter(props); }
  getId() { return this.props.id; }
  getBoardId() { return this.props.boardId; }
  getName() { return this.props.name; }
  getQuery() { return this.props.query; }
  getIsDefault() { return this.props.isDefault; }
  getCreatedAt() { return this.props.createdAt; }
  getUpdatedAt() { return this.props.updatedAt; }
  toJSON() { return { id: this.getId(), boardId: this.getBoardId(), name: this.getName(), query: this.getQuery(), isDefault: this.getIsDefault(), createdAt: this.getCreatedAt(), updatedAt: this.getUpdatedAt() }; }
  update(input: { name?: string; query?: BoardFilterQuery; isDefault?: boolean }): void {
    if (input.name !== undefined) this.props.name = input.name.trim();
    if (input.query !== undefined) this.props.query = input.query;
    if (input.isDefault !== undefined) this.props.isDefault = input.isDefault;
  }
}
