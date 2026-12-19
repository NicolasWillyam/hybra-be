import { Sprint } from '../entities/sprint.entity';
import { SprintIssueRecord } from '../entities/sprint-issue.entity';
export const SPRINT_REPOSITORY=Symbol('SPRINT_REPOSITORY');
export interface SprintRepository { find(id:string):Promise<Sprint|null>;list(boardId:string):Promise<Sprint[]>;save(sprint:Sprint):Promise<Sprint>;delete(id:string):Promise<void>;listIssues(sprintId:string):Promise<SprintIssueRecord[]>;moveIssue(sprintId:string,projectId:string,issueId:string,position:number):Promise<void>;removeIssue(sprintId:string,issueId:string):Promise<void>;reorderIssues(sprintId:string,ids:string[]):Promise<void>; }
