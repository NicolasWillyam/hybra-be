import { WorkspaceRole } from '../enums/workspace-role.enum';

export interface WorkspaceMemberProps {
  id: string;
  workspaceId: string;
  userId: string;
  role: WorkspaceRole;
  joinedAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export class WorkspaceMember {
  private constructor(private props: WorkspaceMemberProps) {}

  static create(
    props: Omit<WorkspaceMemberProps, 'joinedAt' | 'createdAt' | 'updatedAt'>,
  ): WorkspaceMember {
    return new WorkspaceMember({
      ...props,
      joinedAt: new Date(),
    });
  }

  static reconstitute(props: WorkspaceMemberProps): WorkspaceMember {
    return new WorkspaceMember(props);
  }

  changeRole(role: WorkspaceRole): void {
    if (this.props.role === WorkspaceRole.OWNER) {
      throw new Error('Cannot change owner role directly');
    }

    this.props.role = role;
  }

  getId(): string {
    return this.props.id;
  }

  getWorkspaceId(): string {
    return this.props.workspaceId;
  }

  getUserId(): string {
    return this.props.userId;
  }

  getRole(): WorkspaceRole {
    return this.props.role;
  }

  getJoinedAt(): Date | undefined {
    return this.props.joinedAt;
  }

  getCreatedAt(): Date | undefined {
    return this.props.createdAt;
  }

  getUpdatedAt(): Date | undefined {
    return this.props.updatedAt;
  }
}
