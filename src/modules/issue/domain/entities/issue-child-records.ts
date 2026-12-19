export interface IssueCommentRecord { id: string; issueId: string; authorId: string; content: string; createdAt: Date; updatedAt: Date; }
export interface IssueLabelRecord { id: string; projectId: string; name: string; color?: string | null; createdAt: Date; updatedAt: Date; }
export interface IssueLinkRecord { id: string; projectId: string; sourceIssueId: string; targetIssueId: string; linkType: IssueLinkType; createdBy: string; createdAt: Date; }
export interface IssueWorklogRecord { id: string; issueId: string; userId: string; timeSpentSeconds: number; startedAt: Date; description?: string | null; createdAt: Date; updatedAt: Date; }
import { IssueLinkType } from '../enums/issue-link-type.enum';
