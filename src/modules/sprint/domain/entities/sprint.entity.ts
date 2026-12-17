import { SprintState } from '../enums/sprint-state.enum';
export interface SprintProps { id:string;projectId:string;boardId:string;name:string;goal?:string|null;state:SprintState;startDate?:string|null;endDate?:string|null;startedAt?:Date|null;completedAt?:Date|null;createdBy:string;createdAt?:Date;updatedAt?:Date; }
export class Sprint {
  private constructor(private readonly props:SprintProps){}
  static create(props:Omit<SprintProps,'state'|'startedAt'|'completedAt'|'createdAt'|'updatedAt'>){return new Sprint({...props,state:SprintState.FUTURE});}
  static reconstitute(props:SprintProps){return new Sprint(props);}
  getId(){return this.props.id;} getProjectId(){return this.props.projectId;} getBoardId(){return this.props.boardId;} getName(){return this.props.name;} getGoal(){return this.props.goal??null;} getState(){return this.props.state;} getStartDate(){return this.props.startDate??null;} getEndDate(){return this.props.endDate??null;} getCreatedBy(){return this.props.createdBy;} getCreatedAt(){return this.props.createdAt;} getUpdatedAt(){return this.props.updatedAt;}
  toJSON(){return{id:this.props.id,projectId:this.props.projectId,boardId:this.props.boardId,name:this.props.name,goal:this.props.goal??null,state:this.props.state,startDate:this.props.startDate??null,endDate:this.props.endDate??null,startedAt:this.props.startedAt??null,completedAt:this.props.completedAt??null,createdBy:this.props.createdBy,createdAt:this.props.createdAt,updatedAt:this.props.updatedAt};}
  update(input:{name?:string;goal?:string|null;startDate?:string|null;endDate?:string|null}){if(input.name!==undefined)this.props.name=input.name.trim();if(input.goal!==undefined)this.props.goal=input.goal;if(input.startDate!==undefined)this.props.startDate=input.startDate;if(input.endDate!==undefined)this.props.endDate=input.endDate;this.validateDates();}
  start(now=new Date()){if(this.props.state!==SprintState.FUTURE)throw new Error('Only future sprints can be started');if(!this.props.startDate||!this.props.endDate)throw new Error('Sprint dates are required before starting');this.validateDates();this.props.state=SprintState.ACTIVE;this.props.startedAt=now;}
  complete(now=new Date()){if(this.props.state!==SprintState.ACTIVE)throw new Error('Only active sprints can be completed');this.props.state=SprintState.CLOSED;this.props.completedAt=now;}
  private validateDates(){if(this.props.startDate&&this.props.endDate&&this.props.endDate<this.props.startDate)throw new Error('Sprint end date cannot be before start date');}
}
