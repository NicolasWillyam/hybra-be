import { Sprint } from '../../../domain/entities/sprint.entity';
import { SprintOrmEntity } from '../entities/sprint.orm-entity';
export class SprintMapper {
 static toDomain(row:SprintOrmEntity):Sprint{return Sprint.reconstitute({id:row.id,projectId:row.projectId,boardId:row.boardId,name:row.name,goal:row.goal,state:row.state,startDate:row.startDate,endDate:row.endDate,startedAt:row.startedAt,completedAt:row.completedAt,createdBy:row.createdBy,createdAt:row.createdAt,updatedAt:row.updatedAt});}
 static toOrm(sprint:Sprint):SprintOrmEntity{const row=new SprintOrmEntity();Object.assign(row,{id:sprint.getId(),projectId:sprint.getProjectId(),boardId:sprint.getBoardId(),name:sprint.getName(),goal:sprint.getGoal(),state:sprint.getState(),startDate:sprint.getStartDate(),endDate:sprint.getEndDate(),startedAt:sprint.getStartedAt(),completedAt:sprint.getCompletedAt(),createdBy:sprint.getCreatedBy()});return row;}
}
