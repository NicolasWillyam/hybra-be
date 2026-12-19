import { ConflictException,NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { Sprint } from '../../../domain/entities/sprint.entity';
import { SprintIssueRecord } from '../../../domain/entities/sprint-issue.entity';
import { SprintRepository } from '../../../domain/repositories/sprint.repository';
import { SprintOrmEntity } from '../entities/sprint.orm-entity';
import { SprintIssueOrmEntity } from '../entities/sprint-issue.orm-entity';
import { SprintMapper } from '../mappers/sprint.mapper';

export class SprintRepositoryImpl implements SprintRepository {
 constructor(private readonly dataSource:DataSource){}
 async find(id:string):Promise<Sprint|null>{const row=await this.dataSource.getRepository(SprintOrmEntity).findOneBy({id});return row?SprintMapper.toDomain(row):null;}
 async list(boardId:string):Promise<Sprint[]>{const rows=await this.dataSource.getRepository(SprintOrmEntity).find({where:{boardId},order:{createdAt:'DESC'}});return rows.map(SprintMapper.toDomain);}
 async save(sprint:Sprint):Promise<Sprint>{try{const row=await this.dataSource.getRepository(SprintOrmEntity).save(SprintMapper.toOrm(sprint));return SprintMapper.toDomain(row);}catch(error){if(this.isUnique(error))throw new ConflictException('This board already has an active sprint');throw error;}}
 async delete(id:string):Promise<void>{await this.dataSource.getRepository(SprintOrmEntity).delete({id});}
 async listIssues(sprintId:string):Promise<SprintIssueRecord[]>{return this.dataSource.getRepository(SprintIssueOrmEntity).find({where:{sprintId},order:{position:'ASC'}});}
 async moveIssue(sprintId:string,projectId:string,issueId:string,_position:number):Promise<void>{
  await this.dataSource.transaction(async(manager)=>{
   const sprintRows:Array<{state:string;project_id:string}>=await manager.query('SELECT state,project_id FROM sprints WHERE id=$1 FOR UPDATE',[sprintId]);
   if(!sprintRows[0]||sprintRows[0].project_id!==projectId)throw new NotFoundException('Sprint not found');
   if(sprintRows[0].state==='CLOSED')throw new ConflictException('Issues cannot be added to a closed sprint');
   const issueRows=await manager.query('SELECT id FROM issues WHERE id=$1 AND project_id=$2 AND deleted_at IS NULL FOR UPDATE',[issueId,projectId]);
   if(!issueRows.length)throw new NotFoundException('Issue not found in the sprint project');
   const assignments:Array<{id:string;sprint_id:string;state:string}>=await manager.query("SELECT si.id,si.sprint_id,s.state FROM sprint_issues si JOIN sprints s ON s.id=si.sprint_id WHERE si.issue_id=$1 AND s.state IN ('FUTURE','ACTIVE') FOR UPDATE OF si,s",[issueId]);
   if(assignments.some((assignment)=>assignment.sprint_id===sprintId))throw new ConflictException('Issue is already assigned to this sprint');
   for(const assignment of assignments)await manager.getRepository(SprintIssueOrmEntity).delete({id:assignment.id});
   const rows:Array<{position:number}>=await manager.query('SELECT COALESCE(MAX(position),-1)+1 AS position FROM sprint_issues WHERE sprint_id=$1',[sprintId]);
   await manager.getRepository(SprintIssueOrmEntity).insert({sprintId,projectId,issueId,position:Number(rows[0].position)});
  });
 }
 async removeIssue(sprintId:string,issueId:string):Promise<void>{await this.dataSource.transaction(async(manager)=>{const rows:Array<{state:string}>=await manager.query('SELECT state FROM sprints WHERE id=$1 FOR UPDATE',[sprintId]);if(!rows[0])throw new NotFoundException('Sprint not found');if(rows[0].state==='CLOSED')throw new ConflictException('Issues cannot be removed from a closed sprint');await manager.getRepository(SprintIssueOrmEntity).delete({sprintId,issueId});});}
 async reorderIssues(sprintId:string,ids:string[]):Promise<void>{await this.dataSource.transaction(async(manager)=>{const sprintRows:Array<{state:string}>=await manager.query('SELECT state FROM sprints WHERE id=$1 FOR UPDATE',[sprintId]);if(!sprintRows[0])throw new NotFoundException('Sprint not found');if(sprintRows[0].state==='CLOSED')throw new ConflictException('Closed sprint issues cannot be reordered');const repo=manager.getRepository(SprintIssueOrmEntity);const current=await repo.find({where:{sprintId}});if(current.length!==ids.length||new Set(ids).size!==ids.length||current.some((row)=>!ids.includes(row.issueId)))throw new ConflictException('Reorder must include every sprint issue exactly once');await repo.createQueryBuilder().update().set({position:()=> 'position + 1000000'}).where('sprint_id=:sprintId',{sprintId}).execute();for(let position=0;position<ids.length;position++)await repo.update({sprintId,issueId:ids[position]},{position});});}
 private isUnique(error:unknown):boolean{return typeof error==='object'&&error!==null&&'code'in error&&error.code==='23505';}
}
