import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../../auth/presentation/http/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../../auth/presentation/http/guards/jwt-auth-guard';
import type { AuthenticatedUser } from '../../../auth/application/types/authenticated-user';
import { PermissionGuard } from '../../../authorization/presentation/guards/permission.guard';
import { RequirePermission } from '../../../authorization/presentation/decorators/require-permission.decorator';
import { PermissionCode } from '../../../../shared/constants/permission-codes';
import { IssueUseCase } from '../../application/use-cases/issue.use-case';
import {
  IssueCommentUseCase,
  IssueLabelUseCase,
  IssueLinkUseCase,
  IssueWorklogUseCase,
} from '../../application/use-cases/issue-child.use-cases';
import {
  CreateIssueDto,
  UpdateIssueDto,
  ListIssuesDto,
  TransitionIssueDto,
  IssueCommentDto,
  IssueLabelDto,
  IssueLinkDto,
  IssueWorklogDto,
  UpdateIssueWorklogDto,
} from '../dto/issue.dto';
import { IssueLabelResponseDto } from '../dto/issue-label-response.dto';

@ApiTags('Issues')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionGuard)
@RequirePermission(PermissionCode.ISSUES_READ)
@Controller()
export class IssueController {
  constructor(
    private readonly issues: IssueUseCase,
    private readonly comments: IssueCommentUseCase,
    private readonly labels: IssueLabelUseCase,
    private readonly links: IssueLinkUseCase,
    private readonly worklogs: IssueWorklogUseCase,
  ) {}
  @Post('projects/:projectId/issues') create(
    @Param('projectId', ParseUUIDPipe) projectId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateIssueDto,
  ) {
    return this.issues.create({
      projectId,
      userId: user.userId,
      summary: dto.summary,
      description: dto.description,
      issueTypeId: dto.issueTypeId,
      statusId: dto.statusId,
      priorityId: dto.priorityId,
      assigneeId: dto.assigneeId,
      reporterId: dto.reporterId,
      parentIssueId: dto.parentIssueId,
      dueDate: dto.dueDate,
      storyPoints: dto.storyPoints,
      estimateSeconds: dto.estimateSeconds,
    });
  }
  @Get('projects/:projectId/issues') list(
    @Param('projectId', ParseUUIDPipe) projectId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: ListIssuesDto,
  ) {
    return this.issues.list({
      projectId,
      userId: user.userId,
      offset: query.offset,
      limit: query.limit,
      search: query.search,
      statusId: query.statusId,
      assigneeId: query.assigneeId,
      reporterId: query.reporterId,
      filterId: query.filterId,
      sort: query.sort,
      direction: query.direction,
    });
  }
  @Get('issues/:issueId') get(
    @Param('issueId', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.issues.get(id, user.userId);
  }
  @Patch('issues/:issueId') update(
    @Param('issueId', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateIssueDto,
  ) {
    return this.issues.update({
      id,
      userId: user.userId,
      summary: dto.summary,
      description: dto.description,
      issueTypeId: dto.issueTypeId,
      statusId: dto.statusId,
      priorityId: dto.priorityId,
      assigneeId: dto.assigneeId,
      parentIssueId: dto.parentIssueId,
      dueDate: dto.dueDate,
      storyPoints: dto.storyPoints,
      estimateSeconds: dto.estimateSeconds,
    });
  }
  @Delete('issues/:issueId') async delete(
    @Param('issueId', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    await this.issues.delete(id, user.userId);
    return { message: 'Issue deleted successfully.' };
  }
  @Post('issues/:issueId/transition') transition(
    @Param('issueId', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: TransitionIssueDto,
  ) {
    return this.issues.transition({
      id,
      userId: user.userId,
      statusId: dto.statusId,
    });
  }
  @Get('issues/:issueId/comments') listComments(
    @Param('issueId', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.comments.list(id, user.userId);
  }
  @Post('issues/:issueId/comments') createComment(
    @Param('issueId', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: IssueCommentDto,
  ) {
    return this.comments.create({
      issueId: id,
      userId: user.userId,
      content: dto.content,
    });
  }
  @Patch('issues/:issueId/comments/:commentId') updateComment(
    @Param('issueId', ParseUUIDPipe) issueId: string,
    @Param('commentId', ParseUUIDPipe) commentId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: IssueCommentDto,
  ) {
    return this.comments.update({
      issueId,
      commentId,
      userId: user.userId,
      content: dto.content,
    });
  }
  @Delete('issues/:issueId/comments/:commentId') async deleteComment(
    @Param('issueId', ParseUUIDPipe) issueId: string,
    @Param('commentId', ParseUUIDPipe) commentId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    await this.comments.delete({ issueId, commentId, userId: user.userId });
    return { message: 'Issue comment deleted successfully.' };
  }
  @Post('projects/:projectId/labels') createLabel(
    @Param('projectId', ParseUUIDPipe) projectId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: IssueLabelDto,
  ) {
    return this.labels.create({
      projectId,
      userId: user.userId,
      name: dto.name,
      color: dto.color,
    });
  }
  @Get('projects/:projectId/labels') listLabels(
    @Param('projectId', ParseUUIDPipe) projectId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.labels.list(projectId, user.userId);
  }
  @Get('issues/:issueId/labels')
  @ApiOkResponse({ type: IssueLabelResponseDto, isArray: true })
  listIssueLabels(
    @Param('issueId', ParseUUIDPipe) issueId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.labels.listForIssue(issueId, user.userId);
  }
  @Patch('labels/:labelId') updateLabel(
    @Param('labelId', ParseUUIDPipe) labelId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: IssueLabelDto,
  ) {
    return this.labels.update({ labelId, userId: user.userId, name: dto.name, color: dto.color });
  }
  @Delete('labels/:labelId') async deleteLabel(
    @Param('labelId', ParseUUIDPipe) labelId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    await this.labels.delete(labelId, user.userId);
    return { message: 'Issue label deleted successfully.' };
  }
  @Post('issues/:issueId/labels/:labelId') assignLabel(
    @Param('issueId', ParseUUIDPipe) issueId: string,
    @Param('labelId', ParseUUIDPipe) labelId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.labels.assign(issueId, labelId, user.userId);
  }
  @Delete('issues/:issueId/labels/:labelId') unassignLabel(
    @Param('issueId', ParseUUIDPipe) issueId: string,
    @Param('labelId', ParseUUIDPipe) labelId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.labels.unassign(issueId, labelId, user.userId);
  }
  @Post('issues/:issueId/links') createLink(
    @Param('issueId', ParseUUIDPipe) issueId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: IssueLinkDto,
  ) {
    return this.links.create({
      issueId,
      userId: user.userId,
      targetIssueId: dto.targetIssueId,
      linkType: dto.linkType,
    });
  }
  @Get('issues/:issueId/links') listLinks(
    @Param('issueId', ParseUUIDPipe) issueId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.links.list(issueId, user.userId);
  }
  @Delete('issues/:issueId/links/:linkId') async deleteLink(
    @Param('issueId', ParseUUIDPipe) issueId: string,
    @Param('linkId', ParseUUIDPipe) linkId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    await this.links.delete({ issueId, linkId, userId: user.userId });
    return { message: 'Issue link deleted successfully.' };
  }
  @Post('issues/:issueId/worklogs') createWorklog(
    @Param('issueId', ParseUUIDPipe) issueId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: IssueWorklogDto,
  ) {
    return this.worklogs.create({
      issueId,
      userId: user.userId,
      timeSpentSeconds: dto.timeSpentSeconds,
      startedAt: new Date(dto.startedAt),
      description: dto.description,
    });
  }
  @Get('issues/:issueId/worklogs') listWorklogs(
    @Param('issueId', ParseUUIDPipe) issueId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Query('offset') offset = '0',
    @Query('limit') limit = '20',
  ) {
    return this.worklogs.list({
      issueId,
      userId: user.userId,
      offset: Math.max(0, Number(offset) || 0),
      limit: Math.min(100, Math.max(1, Number(limit) || 20)),
    });
  }
  @Patch('worklogs/:worklogId') updateWorklog(
    @Param('worklogId', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateIssueWorklogDto,
  ) {
    return this.worklogs.update({
      id,
      userId: user.userId,
      timeSpentSeconds: dto.timeSpentSeconds,
      startedAt: dto.startedAt ? new Date(dto.startedAt) : undefined,
      description: dto.description,
    });
  }
  @Delete('worklogs/:worklogId') async deleteWorklog(
    @Param('worklogId', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    await this.worklogs.delete(id, user.userId);
    return { message: 'Worklog deleted successfully.' };
  }
}
