import { WorkspaceStatus } from '../enums/workspace-status.enum';

export interface WorkspaceProps {
  id: string;
  ownerId: string;
  name: string;
  slug: string;
  status: WorkspaceStatus;
  createdAt?: Date;
  updatedAt?: Date;
}

export class Workspace {
  private constructor(private props: WorkspaceProps) {}

  static create(
    props: Omit<WorkspaceProps, 'status' | 'createdAt' | 'updatedAt'>,
  ): Workspace {
    return new Workspace({
      ...props,
      status: WorkspaceStatus.ACTIVE,
    });
  }

  static reconstitute(props: WorkspaceProps): Workspace {
    return new Workspace(props);
  }

  updateName(name: string): void {
    this.props.name = name.trim();
  }

  archive(): void {
    this.props.status = WorkspaceStatus.ARCHIVED;
  }

  getId(): string {
    return this.props.id;
  }

  getOwnerId(): string {
    return this.props.ownerId;
  }

  getName(): string {
    return this.props.name;
  }

  getSlug(): string {
    return this.props.slug;
  }

  getStatus(): WorkspaceStatus {
    return this.props.status;
  }

  getCreatedAt(): Date | undefined {
    return this.props.createdAt;
  }

  getUpdatedAt(): Date | undefined {
    return this.props.updatedAt;
  }
}
