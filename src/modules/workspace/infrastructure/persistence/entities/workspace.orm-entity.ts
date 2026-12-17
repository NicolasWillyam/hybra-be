import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { WorkspaceStatus } from '../../../domain/enums/workspace-status.enum';

@Entity('workspaces')
@Index('uq_workspaces_owner_id', ['ownerId'], { unique: true })
@Index('uq_workspaces_slug', ['slug'], { unique: true })
export class WorkspaceOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'owner_id', type: 'uuid' })
  ownerId: string;

  @Column({ type: 'varchar', length: 120 })
  name: string;

  @Column({ type: 'varchar', length: 150 })
  slug: string;

  @Column({
    type: 'varchar',
    length: 20,
    default: WorkspaceStatus.ACTIVE,
  })
  status: WorkspaceStatus;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
