import { IsEnum, IsUUID } from 'class-validator';

import { ProjectRole } from '../../../domain/enums/project-role.enum';

export class AddProjectMemberDto {
  @IsUUID()
  userId: string;

  @IsEnum(ProjectRole)
  role: ProjectRole;
}

export class UpdateProjectMemberDto {
  @IsEnum(ProjectRole)
  role: ProjectRole;
}
