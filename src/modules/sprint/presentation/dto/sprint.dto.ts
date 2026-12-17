import { IsArray,IsDateString,IsOptional,IsString,IsUUID,MaxLength,MinLength,ArrayUnique } from 'class-validator';
export class CreateSprintDto { @IsString() @MinLength(2) @MaxLength(120) name:string; @IsOptional() @IsString() @MaxLength(5000) goal?:string; @IsOptional() @IsDateString() startDate?:string; @IsOptional() @IsDateString() endDate?:string; }
export class UpdateSprintDto { @IsOptional() @IsString() @MinLength(2) @MaxLength(120) name?:string; @IsOptional() @IsString() @MaxLength(5000) goal?:string|null; @IsOptional() @IsDateString() startDate?:string|null; @IsOptional() @IsDateString() endDate?:string|null; }
export class AddSprintIssueDto { @IsUUID() issueId:string; }
export class ReorderSprintIssuesDto { @IsArray() @ArrayUnique() @IsUUID('4',{each:true}) issueIds:string[]; }
