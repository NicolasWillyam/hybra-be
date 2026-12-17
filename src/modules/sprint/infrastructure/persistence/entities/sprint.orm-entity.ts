import { Column,CreateDateColumn,Entity,Index,PrimaryGeneratedColumn,UpdateDateColumn } from 'typeorm';
import { SprintState } from '../../../domain/enums/sprint-state.enum';
@Entity('sprints')
@Index('idx_sprints_board_state',['boardId','state'])
@Index('uq_sprints_active_board',['boardId'],{unique:true,where:"state = 'ACTIVE'"})
export class SprintOrmEntity {
 @PrimaryGeneratedColumn('uuid') id:string; @Column({name:'project_id',type:'uuid'}) projectId:string; @Column({name:'board_id',type:'uuid'}) boardId:string;
 @Column({type:'varchar',length:120}) name:string; @Column({type:'text',nullable:true}) goal:string|null; @Column({type:'varchar',length:16}) state:SprintState;
 @Column({name:'start_date',type:'date',nullable:true}) startDate:string|null; @Column({name:'end_date',type:'date',nullable:true}) endDate:string|null;
 @Column({name:'started_at',type:'timestamptz',nullable:true}) startedAt:Date|null; @Column({name:'completed_at',type:'timestamptz',nullable:true}) completedAt:Date|null;
 @Column({name:'created_by',type:'uuid'}) createdBy:string; @CreateDateColumn({name:'created_at',type:'timestamptz'}) createdAt:Date; @UpdateDateColumn({name:'updated_at',type:'timestamptz'}) updatedAt:Date;
}
