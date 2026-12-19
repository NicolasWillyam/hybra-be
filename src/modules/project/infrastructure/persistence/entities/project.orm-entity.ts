import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { ProjectStatus } from '../../../domain/enums/project-status.enum';
import {
  DefaultAssignee,
  ProjectAccessLevel,
  ProjectStyle,
  ProjectTemplateKey,
  ProjectTypeKey,
} from '../../../presentation/http/dtos/create-project.dto';

@Entity('projects')
@Index('uq_projects_workspace_key', ['workspaceId', 'key'], { unique: true })
@Index('idx_projects_workspace_id', ['workspaceId'])
@Index('idx_projects_status', ['status'])
@Index('idx_projects_created_at', ['createdAt'])
export class ProjectOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'workspace_id', type: 'uuid', nullable: true })
  workspaceId: string | null;

  @Column({
    type: 'varchar',
    length: 20,
    nullable: false,
  })
  key: string;

  @Column({ type: 'varchar', length: 150 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ name: 'project_type', type: 'varchar', length: 50 })
  projectTypeKey: ProjectTypeKey;

  @Column({ type: 'varchar', length: 30 })
  style: ProjectStyle;

  @Column({ name: 'template_key', type: 'varchar', length: 50 })
  templateKey: ProjectTemplateKey;

  @Column({ name: 'access_level', type: 'varchar', length: 30 })
  accessLevel: ProjectAccessLevel;

  @Column({ name: 'default_assignee', type: 'varchar', length: 30 })
  defaultAssignee: DefaultAssignee;

  @Column({ name: 'lead_id', type: 'uuid', nullable: true })
  leadId: string | null;

  @Column({ type: 'text', nullable: true })
  url: string | null;

  @Column({ name: 'avatar_url', type: 'text', nullable: true })
  avatarUrl: string | null;

  @Column({
    type: 'varchar',
    length: 32,
    default: ProjectStatus.ACTIVE,
  })
  status: ProjectStatus;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
