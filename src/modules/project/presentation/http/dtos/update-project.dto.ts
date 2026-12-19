import { IsOptional, IsString, IsUUID, MaxLength, IsEnum } from 'class-validator';
import { ProjectTypeKey } from './create-project.dto';

export class UpdateProjectDto {
  @IsOptional()
  @IsString()
  @MaxLength(150)
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  @IsEnum(ProjectTypeKey)
  projectTypeKey?: ProjectTypeKey;

  @IsOptional()
  @IsUUID()
  leadId?: string | null;

  @IsOptional()
  @IsString()
  url?: string | null;

  @IsOptional()
  @IsString()
  avatarUrl?: string | null;
}
