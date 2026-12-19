import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { ID_GENERATOR, type IdGenerator } from '../../../../shared/application/ports/id-generator.port';
import { ProjectAuthorizationService } from '../../../project/application/services/project-authorization.service';
import { IssueLinkType } from '../../domain/enums/issue-link-type.enum';
import { ISSUE_REPOSITORY, type IssueRepository } from '../../domain/repositories/issue.repository';
import { IssueUseCase } from './issue.use-case';

@Injectable()
export class IssueCommentUseCase {
  constructor(@Inject(ISSUE_REPOSITORY) private readonly repo:IssueRepository,private readonly issues:IssueUseCase,private readonly access:ProjectAuthorizationService,@Inject(ID_GENERATOR) private readonly ids:IdGenerator){}
  async list(issueId:string,userId:string){await this.issues.assertMember(issueId,userId);return this.repo.listComments(issueId);}
  async create(input:{issueId:string;userId:string;content:string}){await this.issues.assertCanEdit(input.issueId,input.userId);return this.repo.saveComment({id:this.ids.generate(),issueId:input.issueId,authorId:input.userId,content:input.content.trim()});}
  async update(input:{issueId:string;commentId:string;userId:string;content:string}){const issue=await this.issues.assertMember(input.issueId,input.userId);const comment=await this.repo.findComment(input.commentId);if(!comment||comment.issueId!==issue.getId())throw new NotFoundException('Issue comment not found');if(comment.authorId!==input.userId)await this.access.assertAdmin(issue.getProjectId(),input.userId);return this.repo.saveComment({...comment,content:input.content.trim()});}
  async delete(input:{issueId:string;commentId:string;userId:string}){const issue=await this.issues.assertMember(input.issueId,input.userId);const comment=await this.repo.findComment(input.commentId);if(!comment||comment.issueId!==issue.getId())throw new NotFoundException('Issue comment not found');if(comment.authorId!==input.userId)await this.access.assertAdmin(issue.getProjectId(),input.userId);await this.repo.deleteComment(comment.id);}
}

@Injectable()
export class IssueLabelUseCase {
  constructor(@Inject(ISSUE_REPOSITORY) private readonly repo:IssueRepository,private readonly issues:IssueUseCase,private readonly access:ProjectAuthorizationService,@Inject(ID_GENERATOR) private readonly ids:IdGenerator){}
  async list(projectId:string,userId:string){await this.access.assertMember(projectId,userId);await this.repo.ensureDefaults(projectId);return this.repo.listLabels(projectId);}
  async listForIssue(issueId:string,userId:string){const issue=await this.issues.assertMember(issueId,userId);return this.repo.listIssueLabels(issue.getId());}
  async create(input:{projectId:string;userId:string;name:string;color?:string}){await this.access.assertAdmin(input.projectId,input.userId);return this.repo.saveLabel({id:this.ids.generate(),projectId:input.projectId,name:input.name,color:input.color});}
  async update(input:{labelId:string;userId:string;name?:string;color?:string|null}){const label=await this.repo.findLabel(input.labelId);if(!label)throw new NotFoundException('Issue label not found');await this.access.assertAdmin(label.projectId,input.userId);return this.repo.saveLabel({id:label.id,projectId:label.projectId,name:input.name??label.name,color:input.color??label.color});}
  async delete(labelId:string,userId:string){const label=await this.repo.findLabel(labelId);if(!label)throw new NotFoundException('Issue label not found');await this.access.assertAdmin(label.projectId,userId);await this.repo.deleteLabel(label.projectId,labelId);}
  async assign(issueId:string,labelId:string,userId:string){const issue=await this.issues.assertCanEdit(issueId,userId);const label=await this.repo.findLabel(labelId);if(!label||label.projectId!==issue.getProjectId())throw new BadRequestException('Label must belong to the issue project');await this.repo.assignLabel(issue.getProjectId(),issueId,labelId);return{message:'Label assigned successfully.'};}
  async unassign(issueId:string,labelId:string,userId:string){await this.issues.assertCanEdit(issueId,userId);await this.repo.unassignLabel(issueId,labelId);return{message:'Label removed successfully.'};}
}

@Injectable()
export class IssueLinkUseCase {
  constructor(@Inject(ISSUE_REPOSITORY) private readonly repo:IssueRepository,private readonly issues:IssueUseCase,@Inject(ID_GENERATOR) private readonly ids:IdGenerator){}
  async list(issueId:string,userId:string){await this.issues.assertMember(issueId,userId);return this.repo.listLinks(issueId);}
  async create(input:{issueId:string;userId:string;targetIssueId:string;linkType:IssueLinkType}){
    const source=await this.issues.assertCanEdit(input.issueId,input.userId);const target=await this.issues.assertMember(input.targetIssueId,input.userId);
    if(source.getId()===target.getId())throw new BadRequestException('An issue cannot link to itself');if(source.getProjectId()!==target.getProjectId())throw new BadRequestException('Linked issues must belong to the same project');
    let sourceId=source.getId(),targetId=target.getId(),linkType=input.linkType;
    if(linkType===IssueLinkType.IS_BLOCKED_BY){[sourceId,targetId]=[targetId,sourceId];linkType=IssueLinkType.BLOCKS;}
    if(linkType===IssueLinkType.IS_DUPLICATED_BY){[sourceId,targetId]=[targetId,sourceId];linkType=IssueLinkType.DUPLICATES;}
    if(linkType===IssueLinkType.RELATES_TO&&sourceId>targetId)[sourceId,targetId]=[targetId,sourceId];
    return this.repo.saveLink({id:this.ids.generate(),projectId:source.getProjectId(),sourceIssueId:sourceId,targetIssueId:targetId,linkType,createdBy:input.userId});
  }
  async delete(input:{issueId:string;linkId:string;userId:string}){const issue=await this.issues.assertCanEdit(input.issueId,input.userId);const link=await this.repo.findLink(input.linkId);if(!link||(link.sourceIssueId!==issue.getId()&&link.targetIssueId!==issue.getId()))throw new NotFoundException('Issue link not found');await this.repo.deleteLink(link.id);}
}

@Injectable()
export class IssueWorklogUseCase {
  constructor(@Inject(ISSUE_REPOSITORY) private readonly repo:IssueRepository,private readonly issues:IssueUseCase,private readonly access:ProjectAuthorizationService,@Inject(ID_GENERATOR) private readonly ids:IdGenerator){}
  async list(input:{issueId:string;userId:string;offset:number;limit:number}){await this.issues.assertMember(input.issueId,input.userId);return this.repo.listWorklogs(input.issueId,input.offset,input.limit);}
  async create(input:{issueId:string;userId:string;timeSpentSeconds:number;startedAt:Date;description?:string}){await this.issues.assertCanEdit(input.issueId,input.userId);if(input.timeSpentSeconds<=0)throw new BadRequestException('Worklog duration must be greater than zero');return this.repo.saveWorklog({id:this.ids.generate(),issueId:input.issueId,userId:input.userId,timeSpentSeconds:input.timeSpentSeconds,startedAt:input.startedAt,description:input.description});}
  async update(input:{id:string;userId:string;timeSpentSeconds?:number;startedAt?:Date;description?:string|null}){const worklog=await this.repo.findWorklog(input.id);if(!worklog)throw new NotFoundException('Worklog not found');const issue=await this.issues.assertMember(worklog.issueId,input.userId);if(worklog.userId!==input.userId)await this.access.assertAdmin(issue.getProjectId(),input.userId);if(input.timeSpentSeconds!==undefined&&input.timeSpentSeconds<=0)throw new BadRequestException('Worklog duration must be greater than zero');return this.repo.saveWorklog({...worklog,...input});}
  async delete(id:string,userId:string){const worklog=await this.repo.findWorklog(id);if(!worklog)throw new NotFoundException('Worklog not found');const issue=await this.issues.assertMember(worklog.issueId,userId);if(worklog.userId!==userId)await this.access.assertAdmin(issue.getProjectId(),userId);await this.repo.deleteWorklog(id);}
}
