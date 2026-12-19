import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

@Entity('board_columns')
@Index('uq_board_columns_position', ['boardId', 'position'], { unique: true })
@Index('uq_board_columns_status', ['boardId', 'statusId'], { unique: true })
export class BoardColumnOrmEntity {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ name: 'board_id', type: 'uuid' }) boardId: string;
  @Column({ type: 'varchar', length: 120 }) name: string;
  @Column({ name: 'status_id', type: 'uuid' }) statusId: string;
  @Column({ type: 'integer' }) position: number;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }) updatedAt: Date;
}
