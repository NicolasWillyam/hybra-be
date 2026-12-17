import { IssueTypeCategory } from '../enums/issue-type-category.enum';
import { IssueStatusCategory } from '../enums/issue-status-category.enum';
export interface IssueTypeRecord { id: string; projectId: string; name: string; description?: string | null; category: IssueTypeCategory; icon?: string | null; color?: string | null; position: number; isSubtask: boolean; }
export interface IssueStatusRecord { id: string; projectId: string; name: string; category: IssueStatusCategory; color?: string | null; position: number; isInitial: boolean; isFinal: boolean; }
export interface IssuePriorityRecord { id: string; projectId: string; name: string; level: number; color?: string | null; position: number; }
export type IssueConfigurationRecord = IssueTypeRecord | IssueStatusRecord | IssuePriorityRecord;
