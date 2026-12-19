import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  Matches,
} from 'class-validator';

export enum ProjectTypeKey {
  SOFTWARE = 'SOFTWARE',
  SERVICE_MANAGEMENT = 'SERVICE_MANAGEMENT',
  BUSINESS = 'BUSINESS',
}

export enum ProjectStyle {
  TEAM_MANAGED = 'TEAM_MANAGED',
  COMPANY_MANAGED = 'COMPANY_MANAGED',
}

export enum ProjectTemplateKey {
  SCRUM = 'SCRUM',
  KANBAN = 'KANBAN',
  BUG_TRACKING = 'BUG_TRACKING',
}

export enum ProjectAccessLevel {
  OPEN = 'OPEN',
  LIMITED = 'LIMITED',
  PRIVATE = 'PRIVATE',
}

export enum DefaultAssignee {
  PROJECT_LEAD = 'PROJECT_LEAD',
  UNASSIGNED = 'UNASSIGNED',
}

export class CreateProjectDto {
  @IsUUID()
  workspaceId: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  @Matches(/^[A-Z][A-Z0-9]*$/)
  key?: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsEnum(ProjectTypeKey)
  projectTypeKey: ProjectTypeKey;

  @IsEnum(ProjectStyle)
  style: ProjectStyle;

  @IsEnum(ProjectTemplateKey)
  templateKey: ProjectTemplateKey;

  @IsEnum(ProjectAccessLevel)
  accessLevel: ProjectAccessLevel;

  @IsEnum(DefaultAssignee)
  defaultAssignee: DefaultAssignee;

  @IsOptional()
  @IsString()
  leadId?: string;

  @IsOptional()
  @IsString()
  url?: string;

  @IsOptional()
  @IsString()
  avatarUrl?: string;
}
