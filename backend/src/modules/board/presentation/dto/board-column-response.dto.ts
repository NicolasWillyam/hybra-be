import { ApiProperty } from '@nestjs/swagger';

export class BoardColumnResponseDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ format: 'uuid' })
  boardId: string;

  @ApiProperty()
  name: string;

  @ApiProperty({ format: 'uuid' })
  statusId: string;

  @ApiProperty({ minimum: 0 })
  position: number;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt: Date;

  @ApiProperty({ type: String, format: 'date-time' })
  updatedAt: Date;
}
