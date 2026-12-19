import { IsIn } from 'class-validator';
import { WorkspaceRole } from '../../domain/enums/workspace-role.enum';

export class UpdateWorkspaceMemberDto {
  @IsIn([WorkspaceRole.ADMIN, WorkspaceRole.MEMBER])
  role: WorkspaceRole;
}
