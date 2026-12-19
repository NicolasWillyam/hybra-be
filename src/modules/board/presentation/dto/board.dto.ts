import { Type } from 'class-transformer';
import { ArrayUnique, IsArray, IsBoolean, IsEnum, IsIn, IsInt, IsOptional, IsString, IsUUID, Max, MaxLength, Min, MinLength, ValidateNested } from 'class-validator';
import { BoardType } from '../../domain/enums/board-type.enum';
import type { BoardFilterField, BoardFilterOperator } from '../../domain/entities/board-filter.entity';

export class CreateBoardDto {
  @IsString() @MinLength(2) @MaxLength(120) name: string;
  @IsEnum(BoardType) type: BoardType;
  @IsOptional() @IsString() @MaxLength(1000) description?: string;
  @IsOptional() @IsBoolean() isDefault?: boolean;
}
export class UpdateBoardDto {
  @IsOptional() @IsString() @MinLength(2) @MaxLength(120) name?: string;
  @IsOptional() @IsString() @MaxLength(1000) description?: string | null;
  @IsOptional() @IsBoolean() isDefault?: boolean;
}
export class CreateBoardColumnDto {
  @IsString() @MinLength(1) @MaxLength(120) name: string;
  @IsUUID() statusId: string;
  @IsOptional() @IsInt() @Min(0) @Max(100000) position?: number;
}
export class UpdateBoardColumnDto {
  @IsOptional() @IsString() @MinLength(1) @MaxLength(120) name?: string;
  @IsOptional() @IsUUID() statusId?: string;
}
export class ReorderBoardColumnsDto { @IsArray() @ArrayUnique() @IsUUID('4', { each: true }) ids: string[]; }
export class BoardFilterConditionDto {
  @IsIn(['issueTypeId', 'statusId', 'priorityId', 'assigneeId', 'reporterId', 'label', 'sprintId']) field: BoardFilterField;
  @IsIn(['EQ', 'NE', 'IN', 'NOT_IN', 'CONTAINS', 'IS_EMPTY', 'NOT_EMPTY']) operator: BoardFilterOperator;
  @IsOptional() value?: string | string[];
}
export class BoardFilterQueryDto {
  @IsIn(['ALL', 'ANY']) match: 'ALL' | 'ANY';
  @IsArray() @ValidateNested({ each: true }) @Type(() => BoardFilterConditionDto)
  conditions: BoardFilterConditionDto[];
}
export class CreateBoardFilterDto {
  @IsString() @MinLength(2) @MaxLength(120) name: string;
  @ValidateNested() @Type(() => BoardFilterQueryDto)
  query: BoardFilterQueryDto;
  @IsOptional() @IsBoolean() isDefault?: boolean;
}
export class UpdateBoardFilterDto {
  @IsOptional() @IsString() @MinLength(2) @MaxLength(120) name?: string;
  @IsOptional() @ValidateNested() @Type(() => BoardFilterQueryDto) query?: BoardFilterQueryDto;
  @IsOptional() @IsBoolean() isDefault?: boolean;
}
