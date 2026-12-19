import { Body,Controller,Delete,Get,Param,ParseUUIDPipe,Patch,Post,UseGuards } from '@nestjs/common';
import { ApiBearerAuth,ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../../auth/presentation/http/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../../auth/presentation/http/guards/jwt-auth-guard';
import type { AuthenticatedUser } from '../../../auth/application/types/authenticated-user';
import { PermissionGuard } from '../../../authorization/presentation/guards/permission.guard';
import { RequirePermission } from '../../../authorization/presentation/decorators/require-permission.decorator';
import { PermissionCode } from '../../../../shared/constants/permission-codes';
import { SprintUseCase } from '../../application/use-cases/sprint.use-case';
import { AddSprintIssueDto,CreateSprintDto,ReorderSprintIssuesDto,UpdateSprintDto } from '../dto/sprint.dto';

@ApiTags('Sprints') @ApiBearerAuth() @UseGuards(JwtAuthGuard,PermissionGuard) @RequirePermission(PermissionCode.SPRINTS_READ) @Controller()
export class SprintController {
 constructor(private readonly sprints:SprintUseCase){}
 @Post('boards/:boardId/sprints') create(@Param('boardId',ParseUUIDPipe)boardId:string,@CurrentUser()user:AuthenticatedUser,@Body()dto:CreateSprintDto){return this.sprints.create({boardId,userId:user.userId,name:dto.name,goal:dto.goal,startDate:dto.startDate,endDate:dto.endDate});}
 @Get('boards/:boardId/sprints') list(@Param('boardId',ParseUUIDPipe)boardId:string,@CurrentUser()user:AuthenticatedUser){return this.sprints.list(boardId,user.userId);}
 @Get('sprints/:sprintId') get(@Param('sprintId',ParseUUIDPipe)id:string,@CurrentUser()user:AuthenticatedUser){return this.sprints.get(id,user.userId);}
 @Patch('sprints/:sprintId') update(@Param('sprintId',ParseUUIDPipe)id:string,@CurrentUser()user:AuthenticatedUser,@Body()dto:UpdateSprintDto){return this.sprints.update({id,userId:user.userId,name:dto.name,goal:dto.goal,startDate:dto.startDate,endDate:dto.endDate});}
 @Delete('sprints/:sprintId') async delete(@Param('sprintId',ParseUUIDPipe)id:string,@CurrentUser()user:AuthenticatedUser){await this.sprints.delete(id,user.userId);return{message:'Sprint deleted successfully.'};}
 @Post('sprints/:sprintId/start') start(@Param('sprintId',ParseUUIDPipe)id:string,@CurrentUser()user:AuthenticatedUser){return this.sprints.start(id,user.userId);}
 @Post('sprints/:sprintId/complete') complete(@Param('sprintId',ParseUUIDPipe)id:string,@CurrentUser()user:AuthenticatedUser){return this.sprints.complete(id,user.userId);}
 @Post('sprints/:sprintId/issues') addIssue(@Param('sprintId',ParseUUIDPipe)sprintId:string,@CurrentUser()user:AuthenticatedUser,@Body()dto:AddSprintIssueDto){return this.sprints.addIssue({sprintId,issueId:dto.issueId,userId:user.userId});}
 @Patch('sprints/:sprintId/issues/reorder') reorder(@Param('sprintId',ParseUUIDPipe)sprintId:string,@CurrentUser()user:AuthenticatedUser,@Body()dto:ReorderSprintIssuesDto){return this.sprints.reorderIssues({sprintId,userId:user.userId,issueIds:dto.issueIds});}
 @Delete('sprints/:sprintId/issues/:issueId') removeIssue(@Param('sprintId',ParseUUIDPipe)sprintId:string,@Param('issueId',ParseUUIDPipe)issueId:string,@CurrentUser()user:AuthenticatedUser){return this.sprints.removeIssue({sprintId,issueId,userId:user.userId});}
}
