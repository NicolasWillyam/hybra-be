import { IsBoolean, IsDateString, IsEnum, IsIn, IsInt, IsOptional, IsString, IsUUID, Max, MaxLength, Min, MinLength } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IssueTypeCategory } from '../../domain/enums/issue-type-category.enum';
import { IssueStatusCategory } from '../../domain/enums/issue-status-category.enum';
import { IssueLinkType } from '../../domain/enums/issue-link-type.enum';

export class CreateIssueDto {
  @IsString() @MinLength(1) @MaxLength(255) summary: string;
  @IsOptional() @IsString() @MaxLength(20000) description?: string;
  @IsOptional() @IsUUID() issueTypeId?: string; @IsOptional() @IsUUID() statusId?: string; @IsOptional() @IsUUID() priorityId?: string;
  @IsOptional() @IsUUID() assigneeId?: string; @IsOptional() @IsUUID() reporterId?: string; @IsOptional() @IsUUID() parentIssueId?: string;
  @IsOptional() @IsDateString() dueDate?: string; @IsOptional() @Min(0) @Max(100000) storyPoints?: number; @IsOptional() @IsInt() @Min(0) estimateSeconds?: number;
}
export class UpdateIssueDto {
  @IsOptional() @IsString() @MinLength(1) @MaxLength(255) summary?: string;
  @IsOptional() @IsString() @MaxLength(20000) description?: string | null;
  @IsOptional() @IsUUID() issueTypeId?: string; @IsOptional() @IsUUID() statusId?: string; @IsOptional() @IsUUID() priorityId?: string;
  @IsOptional() @IsUUID() assigneeId?: string | null; @IsOptional() @IsUUID() parentIssueId?: string | null;
  @IsOptional() @IsDateString() dueDate?: string | null; @IsOptional() @Min(0) @Max(100000) storyPoints?: number | null; @IsOptional() @IsInt() @Min(0) estimateSeconds?: number | null;
}
export class ListIssuesDto {
  @ApiPropertyOptional({ type: Number, minimum: 0, default: 0 })
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) offset = 0;

  @ApiPropertyOptional({ type: Number, minimum: 1, maximum: 100, default: 20 })
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(100) limit = 20;

  @ApiPropertyOptional() @IsOptional() @IsString() search?: string;
  @ApiPropertyOptional({ format: 'uuid' }) @IsOptional() @IsUUID() statusId?: string;
  @ApiPropertyOptional({ format: 'uuid' }) @IsOptional() @IsUUID() assigneeId?: string;
  @ApiPropertyOptional({ format: 'uuid' }) @IsOptional() @IsUUID() reporterId?: string;
  @ApiPropertyOptional({ format: 'uuid' }) @IsOptional() @IsUUID() filterId?: string;
  @ApiPropertyOptional({ enum: ['createdAt', 'updatedAt', 'issueNumber'] })
  @IsOptional() @IsIn(['createdAt','updatedAt','issueNumber']) sort?: 'createdAt'|'updatedAt'|'issueNumber';
  @ApiPropertyOptional({ enum: ['ASC', 'DESC'] })
  @IsOptional() @IsIn(['ASC','DESC']) direction?: 'ASC'|'DESC';
}
export class TransitionIssueDto { @IsUUID() statusId: string; }
export class IssueTypeDto { @IsString() @MinLength(2) @MaxLength(80) name:string; @IsEnum(IssueTypeCategory) category:IssueTypeCategory; @IsOptional() @IsString() @MaxLength(2000) description?:string; @IsOptional() @IsString() @MaxLength(100) icon?:string; @IsOptional() @IsString() @MaxLength(20) color?:string; @IsOptional() @IsInt() @Min(0) position?:number; @IsOptional() @IsBoolean() isSubtask?:boolean; }
export class IssueStatusDto { @IsString() @MinLength(2) @MaxLength(80) name:string; @IsEnum(IssueStatusCategory) category:IssueStatusCategory; @IsOptional() @IsString() @MaxLength(20) color?:string; @IsOptional() @IsInt() @Min(0) position?:number; @IsOptional() @IsBoolean() isInitial?:boolean; @IsOptional() @IsBoolean() isFinal?:boolean; }
export class IssuePriorityDto { @IsString() @MinLength(2) @MaxLength(40) name:string; @IsInt() @Min(1) @Max(100) level:number; @IsOptional() @IsString() @MaxLength(20) color?:string; @IsOptional() @IsInt() @Min(0) position?:number; }
export class IssueCommentDto { @IsString() @MinLength(1) @MaxLength(10000) content:string; }
export class IssueLabelDto { @IsString() @MinLength(1) @MaxLength(80) name:string; @IsOptional() @IsString() @MaxLength(20) color?:string; }
export class IssueLinkDto { @IsUUID() targetIssueId:string; @IsEnum(IssueLinkType) linkType:IssueLinkType; }
export class IssueWorklogDto { @IsInt() @Min(1) timeSpentSeconds:number; @IsDateString() startedAt:string; @IsOptional() @IsString() @MaxLength(10000) description?:string; }
export class UpdateIssueWorklogDto { @IsOptional() @IsInt() @Min(1) timeSpentSeconds?:number; @IsOptional() @IsDateString() startedAt?:string; @IsOptional() @IsString() @MaxLength(10000) description?:string|null; }
