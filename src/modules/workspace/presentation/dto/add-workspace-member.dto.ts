import { IsIn, IsOptional, IsUUID } from 'class-validator';
import { WorkspaceRole } from '../../domain/enums/workspace-role.enum';

export class AddWorkspaceMemberDto {
  @IsUUID()
  userId: string;

  @IsOptional()
  @IsIn([WorkspaceRole.ADMIN, WorkspaceRole.MEMBER])
  role?: WorkspaceRole;
}
