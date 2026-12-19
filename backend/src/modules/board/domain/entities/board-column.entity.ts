export interface BoardColumnProps {
  id: string;
  boardId: string;
  name: string;
  statusId: string;
  position: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export class BoardColumn {
  private constructor(private readonly props: BoardColumnProps) {}
  static create(props: Omit<BoardColumnProps, 'createdAt' | 'updatedAt'>): BoardColumn { return new BoardColumn(props); }
  static reconstitute(props: BoardColumnProps): BoardColumn { return new BoardColumn(props); }
  getId() { return this.props.id; }
  getBoardId() { return this.props.boardId; }
  getName() { return this.props.name; }
  getStatusId() { return this.props.statusId; }
  getPosition() { return this.props.position; }
  getCreatedAt() { return this.props.createdAt; }
  getUpdatedAt() { return this.props.updatedAt; }
  toJSON() { return { id: this.getId(), boardId: this.getBoardId(), name: this.getName(), statusId: this.getStatusId(), position: this.getPosition(), createdAt: this.getCreatedAt(), updatedAt: this.getUpdatedAt() }; }
  update(input: { name?: string; statusId?: string }): void {
    if (input.name !== undefined) this.props.name = input.name.trim();
    if (input.statusId !== undefined) this.props.statusId = input.statusId;
  }
}
