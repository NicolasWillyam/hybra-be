import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../../auth/presentation/http/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../../auth/presentation/http/guards/jwt-auth-guard';
import type { AuthenticatedUser } from '../../../auth/application/types/authenticated-user';
import { PermissionGuard } from '../../../authorization/presentation/guards/permission.guard';
import { RequirePermission } from '../../../authorization/presentation/decorators/require-permission.decorator';
import { PermissionCode } from '../../../../shared/constants/permission-codes';
import { IssueConfigurationUseCase } from '../../application/use-cases/issue-configuration.use-case';
import { IssuePriorityDto, IssueStatusDto, IssueTypeDto } from '../dto/issue.dto';

@ApiTags('Issue Configuration') @ApiBearerAuth() @UseGuards(JwtAuthGuard,PermissionGuard) @RequirePermission(PermissionCode.PROJECT_SETTINGS_MANAGE) @Controller()
export class IssueConfigurationController {
  constructor(private readonly config:IssueConfigurationUseCase){}
  @Get('projects/:projectId/issue-types') types(@Param('projectId',ParseUUIDPipe) id:string,@CurrentUser() user:AuthenticatedUser){return this.config.listTypes(id,user.userId);}
  @Post('projects/:projectId/issue-types') createType(@Param('projectId',ParseUUIDPipe) id:string,@CurrentUser() user:AuthenticatedUser,@Body() dto:IssueTypeDto){return this.config.saveType({projectId:id,userId:user.userId,name:dto.name,category:dto.category,description:dto.description,icon:dto.icon,color:dto.color,position:dto.position,isSubtask:dto.isSubtask});}
  @Patch('issue-types/:id') updateType(@Param('id',ParseUUIDPipe) id:string,@CurrentUser() user:AuthenticatedUser,@Body() dto:IssueTypeDto){return this.config.updateType(id,user.userId,dto);}
  @Delete('issue-types/:id') async deleteType(@Param('id',ParseUUIDPipe) id:string,@CurrentUser() user:AuthenticatedUser){await this.config.deleteTypeById(id,user.userId);return{message:'Issue type deleted successfully.'};}
  @Get('projects/:projectId/issue-statuses') statuses(@Param('projectId',ParseUUIDPipe) id:string,@CurrentUser() user:AuthenticatedUser){return this.config.listStatuses(id,user.userId);}
  @Post('projects/:projectId/issue-statuses') createStatus(@Param('projectId',ParseUUIDPipe) id:string,@CurrentUser() user:AuthenticatedUser,@Body() dto:IssueStatusDto){return this.config.saveStatus({projectId:id,userId:user.userId,name:dto.name,category:dto.category,color:dto.color,position:dto.position,isInitial:dto.isInitial,isFinal:dto.isFinal});}
  @Patch('issue-statuses/:id') updateStatus(@Param('id',ParseUUIDPipe) id:string,@CurrentUser() user:AuthenticatedUser,@Body() dto:IssueStatusDto){return this.config.updateStatus(id,user.userId,dto);}
  @Delete('issue-statuses/:id') async deleteStatus(@Param('id',ParseUUIDPipe) id:string,@CurrentUser() user:AuthenticatedUser){await this.config.deleteStatusById(id,user.userId);return{message:'Issue status deleted successfully.'};}
  @Get('projects/:projectId/issue-priorities') priorities(@Param('projectId',ParseUUIDPipe) id:string,@CurrentUser() user:AuthenticatedUser){return this.config.listPriorities(id,user.userId);}
  @Post('projects/:projectId/issue-priorities') createPriority(@Param('projectId',ParseUUIDPipe) id:string,@CurrentUser() user:AuthenticatedUser,@Body() dto:IssuePriorityDto){return this.config.savePriority({projectId:id,userId:user.userId,name:dto.name,level:dto.level,color:dto.color,position:dto.position});}
  @Patch('issue-priorities/:id') updatePriority(@Param('id',ParseUUIDPipe) id:string,@CurrentUser() user:AuthenticatedUser,@Body() dto:IssuePriorityDto){return this.config.updatePriority(id,user.userId,dto);}
  @Delete('issue-priorities/:id') async deletePriority(@Param('id',ParseUUIDPipe) id:string,@CurrentUser() user:AuthenticatedUser){await this.config.deletePriorityById(id,user.userId);return{message:'Issue priority deleted successfully.'};}
}
