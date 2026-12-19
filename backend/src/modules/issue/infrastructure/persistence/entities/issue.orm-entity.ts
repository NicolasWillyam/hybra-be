import { Column, CreateDateColumn, DeleteDateColumn, Entity, Index, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { IssueStatusCategory } from '../../../domain/enums/issue-status-category.enum';
import { IssueTypeCategory } from '../../../domain/enums/issue-type-category.enum';
import { IssueLinkType } from '../../../domain/enums/issue-link-type.enum';

@Entity('issue_types')
@Index('uq_issue_types_project_name', ['projectId', 'name'], { unique: true })
export class IssueTypeOrmEntity {
  @PrimaryGeneratedColumn('uuid') id: string; @Column({ name: 'project_id', type: 'uuid' }) projectId: string;
  @Column({ type: 'varchar', length: 80 }) name: string; @Column({ type: 'text', nullable: true }) description: string | null;
  @Column({ type: 'varchar', length: 20 }) category: IssueTypeCategory; @Column({ type: 'varchar', length: 100, nullable: true }) icon: string | null;
  @Column({ type: 'varchar', length: 20, nullable: true }) color: string | null; @Column({ type: 'integer', default: 0 }) position: number;
  @Column({ name: 'is_subtask', type: 'boolean', default: false }) isSubtask: boolean;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt: Date; @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }) updatedAt: Date;
}
@Entity('issue_statuses')
@Index('uq_issue_statuses_project_name', ['projectId', 'name'], { unique: true })
export class IssueStatusOrmEntity {
  @PrimaryGeneratedColumn('uuid') id: string; @Column({ name: 'project_id', type: 'uuid' }) projectId: string;
  @Column({ type: 'varchar', length: 80 }) name: string; @Column({ type: 'varchar', length: 20 }) category: IssueStatusCategory;
  @Column({ type: 'varchar', length: 20, nullable: true }) color: string | null; @Column({ type: 'integer', default: 0 }) position: number;
  @Column({ name: 'is_initial', type: 'boolean', default: false }) isInitial: boolean; @Column({ name: 'is_final', type: 'boolean', default: false }) isFinal: boolean;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt: Date; @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }) updatedAt: Date;
}
@Entity('issue_priorities')
@Index('uq_issue_priorities_project_name', ['projectId', 'name'], { unique: true })
export class IssuePriorityOrmEntity {
  @PrimaryGeneratedColumn('uuid') id: string; @Column({ name: 'project_id', type: 'uuid' }) projectId: string;
  @Column({ type: 'varchar', length: 40 }) name: string; @Column({ type: 'integer' }) level: number;
  @Column({ type: 'varchar', length: 20, nullable: true }) color: string | null; @Column({ type: 'integer', default: 0 }) position: number;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt: Date; @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }) updatedAt: Date;
}
@Entity('issues')
@Index('uq_issues_project_number', ['projectId', 'issueNumber'], { unique: true })
@Index('uq_issues_project_key', ['projectId', 'issueKey'], { unique: true })
@Index('idx_issues_project_status', ['projectId', 'statusId'])
export class IssueOrmEntity {
  @PrimaryGeneratedColumn('uuid') id: string; @Column({ name: 'project_id', type: 'uuid' }) projectId: string;
  @Column({ name: 'issue_number', type: 'integer' }) issueNumber: number; @Column({ name: 'issue_key', type: 'varchar', length: 80 }) issueKey: string;
  @Column({ type: 'varchar', length: 255 }) summary: string; @Column({ type: 'text', nullable: true }) description: string | null;
  @Column({ name: 'issue_type_id', type: 'uuid' }) issueTypeId: string; @Column({ name: 'status_id', type: 'uuid' }) statusId: string;
  @Column({ name: 'priority_id', type: 'uuid' }) priorityId: string; @Column({ name: 'assignee_id', type: 'uuid', nullable: true }) assigneeId: string | null;
  @Column({ name: 'reporter_id', type: 'uuid' }) reporterId: string; @Column({ name: 'parent_issue_id', type: 'uuid', nullable: true }) parentIssueId: string | null;
  @Column({ name: 'due_date', type: 'date', nullable: true }) dueDate: string | null; @Column({ name: 'story_points', type: 'numeric', precision: 10, scale: 2, nullable: true }) storyPoints: string | null;
  @Column({ name: 'estimate_seconds', type: 'integer', nullable: true }) estimateSeconds: number | null; @Column({ name: 'resolved_at', type: 'timestamptz', nullable: true }) resolvedAt: Date | null;
  @Column({ name: 'created_by', type: 'uuid' }) createdBy: string; @Column({ name: 'updated_by', type: 'uuid' }) updatedBy: string;
  @DeleteDateColumn({ name: 'deleted_at', type: 'timestamptz', nullable: true }) deletedAt: Date | null;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt: Date; @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }) updatedAt: Date;
}
@Entity('issue_comments')
@Index('idx_issue_comments_issue', ['issueId', 'createdAt'])
export class IssueCommentOrmEntity {
  @PrimaryGeneratedColumn('uuid') id: string; @Column({ name: 'issue_id', type: 'uuid' }) issueId: string; @Column({ name: 'author_id', type: 'uuid' }) authorId: string;
  @Column({ type: 'text' }) content: string; @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt: Date; @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }) updatedAt: Date;
}
@Entity('issue_labels')
@Index('uq_issue_labels_project_name', ['projectId', 'normalizedName'], { unique: true })
export class IssueLabelOrmEntity {
  @PrimaryGeneratedColumn('uuid') id: string; @Column({ name: 'project_id', type: 'uuid' }) projectId: string; @Column({ type: 'varchar', length: 80 }) name: string;
  @Column({ name: 'normalized_name', type: 'varchar', length: 80 }) normalizedName: string; @Column({ type: 'varchar', length: 20, nullable: true }) color: string | null;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt: Date; @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }) updatedAt: Date;
}
@Entity('issue_label_assignments')
@Index('uq_issue_label_assignment', ['issueId', 'labelId'], { unique: true })
export class IssueLabelAssignmentOrmEntity {
  @PrimaryGeneratedColumn('uuid') id: string; @Column({ name: 'project_id', type: 'uuid' }) projectId: string; @Column({ name: 'issue_id', type: 'uuid' }) issueId: string; @Column({ name: 'label_id', type: 'uuid' }) labelId: string;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt: Date;
}
@Entity('issue_links')
@Index('uq_issue_links', ['sourceIssueId', 'targetIssueId', 'linkType'], { unique: true })
export class IssueLinkOrmEntity {
  @PrimaryGeneratedColumn('uuid') id: string; @Column({ name: 'project_id', type: 'uuid' }) projectId: string; @Column({ name: 'source_issue_id', type: 'uuid' }) sourceIssueId: string;
  @Column({ name: 'target_issue_id', type: 'uuid' }) targetIssueId: string; @Column({ name: 'link_type', type: 'varchar', length: 24 }) linkType: IssueLinkType;
  @Column({ name: 'created_by', type: 'uuid' }) createdBy: string; @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt: Date;
}
@Entity('issue_worklogs')
@Index('idx_issue_worklogs_issue_started', ['issueId', 'startedAt'])
export class IssueWorklogOrmEntity {
  @PrimaryGeneratedColumn('uuid') id: string; @Column({ name: 'issue_id', type: 'uuid' }) issueId: string; @Column({ name: 'user_id', type: 'uuid' }) userId: string;
  @Column({ name: 'time_spent_seconds', type: 'integer' }) timeSpentSeconds: number; @Column({ name: 'started_at', type: 'timestamptz' }) startedAt: Date; @Column({ type: 'text', nullable: true }) description: string | null;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' }) createdAt: Date; @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' }) updatedAt: Date;
}
