import { Issue } from '../../../domain/entities/issue.entity';
import { IssueStatusCategory } from '../../../domain/enums/issue-status-category.enum';
import { IssueOrmEntity } from '../entities/issue.orm-entity';

export class IssueMapper {
  static toDomain(row: IssueOrmEntity, statusCategory: IssueStatusCategory): Issue {
    return Issue.reconstitute({
      id: row.id, projectId: row.projectId, issueNumber: row.issueNumber, issueKey: row.issueKey,
      summary: row.summary, description: row.description, issueTypeId: row.issueTypeId, statusId: row.statusId,
      statusCategory, priorityId: row.priorityId, assigneeId: row.assigneeId, reporterId: row.reporterId,
      parentIssueId: row.parentIssueId, dueDate: row.dueDate, storyPoints: row.storyPoints === null ? null : Number(row.storyPoints),
      estimateSeconds: row.estimateSeconds, resolvedAt: row.resolvedAt, createdBy: row.createdBy, updatedBy: row.updatedBy,
      createdAt: row.createdAt, updatedAt: row.updatedAt, deletedAt: row.deletedAt,
    });
  }
  static toOrm(issue: Issue): IssueOrmEntity {
    const row = new IssueOrmEntity();
    Object.assign(row, {
      id: issue.getId(), projectId: issue.getProjectId(), issueNumber: issue.getIssueNumber(), issueKey: issue.getIssueKey(),
      summary: issue.getSummary(), description: issue.getDescription(), issueTypeId: issue.getIssueTypeId(),
      statusId: issue.getStatusId(), priorityId: issue.getPriorityId(), assigneeId: issue.getAssigneeId(),
      reporterId: issue.getReporterId(), parentIssueId: issue.getParentIssueId(), dueDate: issue.getDueDate(),
      storyPoints: issue.getStoryPoints(), estimateSeconds: issue.getEstimateSeconds(), resolvedAt: issue.getResolvedAt(),
      createdBy: issue.getCreatedBy(), updatedBy: issue.getUpdatedBy(),
    });
    return row;
  }
}
