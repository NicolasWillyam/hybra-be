import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
} from 'class-validator';

export class CreateProjectDto {
  @IsOptional()
  @IsString()
  @MaxLength(20)
  @Matches(/^[A-Z][A-Z0-9]*$/, {
    message: 'Project key must contain uppercase letters and numbers.',
  })
  key?: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsString()
  @IsNotEmpty()
  projectType: string;

  @IsOptional()
  @IsUUID()
  leadId?: string;

  @IsOptional()
  @IsString()
  url?: string;

  @IsOptional()
  @IsString()
  avatarUrl?: string;
}
