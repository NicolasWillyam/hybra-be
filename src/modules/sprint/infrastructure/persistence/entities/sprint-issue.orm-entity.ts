import { CreateDateColumn,Entity,Index,PrimaryGeneratedColumn,Column } from 'typeorm';
@Entity('sprint_issues')
@Index('uq_sprint_issue',['sprintId','issueId'],{unique:true})
@Index('uq_sprint_issue_position',['sprintId','position'],{unique:true})
export class SprintIssueOrmEntity {
 @PrimaryGeneratedColumn('uuid') id:string; @Column({name:'sprint_id',type:'uuid'}) sprintId:string; @Column({name:'project_id',type:'uuid'}) projectId:string; @Column({name:'issue_id',type:'uuid'}) issueId:string; @Column({type:'integer'}) position:number; @CreateDateColumn({name:'added_at',type:'timestamptz'}) addedAt:Date;
}
