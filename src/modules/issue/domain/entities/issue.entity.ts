import { IssueStatusCategory } from '../enums/issue-status-category.enum';
export interface IssueProps {
  id: string; projectId: string; issueNumber: number; issueKey: string; summary: string; description?: string | null;
  issueTypeId: string; statusId: string; statusCategory: IssueStatusCategory; priorityId: string; assigneeId?: string | null;
  reporterId: string; parentIssueId?: string | null; dueDate?: string | null; storyPoints?: number | null; estimateSeconds?: number | null;
  resolvedAt?: Date | null; createdBy: string; updatedBy: string; createdAt?: Date; updatedAt?: Date; deletedAt?: Date | null;
}
export class Issue {
  private constructor(private readonly props: IssueProps) {}
  static create(props: Omit<IssueProps, 'createdAt' | 'updatedAt' | 'resolvedAt' | 'deletedAt'>): Issue { return new Issue(props); }
  static reconstitute(props: IssueProps): Issue { return new Issue(props); }
  getId() { return this.props.id; }
  getProjectId() { return this.props.projectId; }
  getIssueNumber() { return this.props.issueNumber; }
  getIssueKey() { return this.props.issueKey; }
  getSummary() { return this.props.summary; }
  getDescription() { return this.props.description ?? null; }
  getIssueTypeId() { return this.props.issueTypeId; }
  getStatusId() { return this.props.statusId; }
  getStatusCategory() { return this.props.statusCategory; }
  getPriorityId() { return this.props.priorityId; }
  getAssigneeId() { return this.props.assigneeId ?? null; }
  getReporterId() { return this.props.reporterId; }
  getParentIssueId() { return this.props.parentIssueId ?? null; }
  getDueDate() { return this.props.dueDate ?? null; }
  getStoryPoints() { return this.props.storyPoints ?? null; }
  getEstimateSeconds() { return this.props.estimateSeconds ?? null; }
  getResolvedAt() { return this.props.resolvedAt ?? null; }
  getCreatedBy() { return this.props.createdBy; }
  getUpdatedBy() { return this.props.updatedBy; }
  getCreatedAt() { return this.props.createdAt; }
  toJSON() { return { id:this.props.id,projectId:this.props.projectId,issueNumber:this.props.issueNumber,issueKey:this.props.issueKey,summary:this.props.summary,description:this.props.description,issueTypeId:this.props.issueTypeId,statusId:this.props.statusId,statusCategory:this.props.statusCategory,priorityId:this.props.priorityId,assigneeId:this.props.assigneeId??null,reporterId:this.props.reporterId,parentIssueId:this.props.parentIssueId??null,dueDate:this.props.dueDate??null,storyPoints:this.props.storyPoints??null,estimateSeconds:this.props.estimateSeconds??null,resolvedAt:this.props.resolvedAt??null,createdBy:this.props.createdBy,updatedBy:this.props.updatedBy,createdAt:this.props.createdAt,updatedAt:this.props.updatedAt }; }
  update(input: Partial<Pick<IssueProps, 'summary' | 'description' | 'issueTypeId' | 'statusId' | 'statusCategory' | 'priorityId' | 'assigneeId' | 'parentIssueId' | 'dueDate' | 'storyPoints' | 'estimateSeconds'>>, actorId: string): void {
    Object.assign(this.props, input, { updatedBy: actorId, updatedAt: new Date() });
    if (this.props.statusCategory === IssueStatusCategory.DONE && !this.props.resolvedAt) this.props.resolvedAt = new Date();
    if (this.props.statusCategory !== IssueStatusCategory.DONE) this.props.resolvedAt = null;
  }
  transition(statusId: string, category: IssueStatusCategory, actorId: string): void {
    if (this.props.statusCategory === IssueStatusCategory.DONE && category === IssueStatusCategory.TO_DO) throw new Error('Issues must be reopened through an in-progress status');
    this.update({ statusId, statusCategory: category }, actorId);
  }
}
