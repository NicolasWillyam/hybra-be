import { BoardType } from '../enums/board-type.enum';

export interface BoardProps {
  id: string;
  projectId: string;
  name: string;
  description?: string | null;
  type: BoardType;
  isDefault: boolean;
  createdBy: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export class Board {
  private constructor(private readonly props: BoardProps) {}

  static create(props: Omit<BoardProps, 'createdAt' | 'updatedAt'>): Board {
    return new Board(props);
  }

  static reconstitute(props: BoardProps): Board {
    return new Board(props);
  }

  getId() { return this.props.id; }
  getProjectId() { return this.props.projectId; }
  getName() { return this.props.name; }
  getDescription() { return this.props.description ?? null; }
  getType() { return this.props.type; }
  getIsDefault() { return this.props.isDefault; }
  getCreatedBy() { return this.props.createdBy; }
  getCreatedAt() { return this.props.createdAt; }
  getUpdatedAt() { return this.props.updatedAt; }
  toJSON() { return { id: this.getId(), projectId: this.getProjectId(), name: this.getName(), description: this.getDescription(), type: this.getType(), isDefault: this.getIsDefault(), createdBy: this.getCreatedBy(), createdAt: this.getCreatedAt(), updatedAt: this.getUpdatedAt() }; }

  update(input: { name?: string; description?: string | null; isDefault?: boolean }): void {
    if (input.name !== undefined) this.props.name = input.name.trim();
    if (input.description !== undefined) this.props.description = input.description;
    if (input.isDefault !== undefined) this.props.isDefault = input.isDefault;
  }
}
