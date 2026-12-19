import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import type { BoardFilterQuery } from '../../../domain/entities/board-filter.entity';

@Entity('board_filters')
@Index('idx_board_filters_board_id', ['boardId'])
export class BoardFilterOrmEntity {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ name: 'board_id', type: 'uuid' }) boardId: string;
  @Column({ type: 'varchar', length: 120 }) name: string;
  @Column({ type: 'jsonb' }) query: BoardFilterQuery;
  @Column({ name: 'is_default', type: 'boolean', default: false }) isDefault: boolean;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt: Date;
  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }) updatedAt: Date;
}
