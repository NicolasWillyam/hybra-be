import { MigrationInterface,QueryRunner } from 'typeorm';
export class CreateSprintTables1793420000000 implements MigrationInterface {
 name='CreateSprintTables1793420000000';
 async up(q:QueryRunner):Promise<void>{
  await q.query(`ALTER TABLE boards ADD CONSTRAINT uq_boards_project_id UNIQUE(project_id,id)`);
  await q.query(`CREATE TABLE sprints(id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),project_id uuid NOT NULL,board_id uuid NOT NULL,name varchar(120) NOT NULL,goal text,state varchar(16) NOT NULL DEFAULT 'FUTURE' CHECK(state IN ('FUTURE','ACTIVE','CLOSED')),start_date date,end_date date,started_at timestamptz,completed_at timestamptz,created_by uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT,created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now(),UNIQUE(project_id,id),CHECK(end_date IS NULL OR start_date IS NULL OR end_date>=start_date),FOREIGN KEY(project_id,board_id) REFERENCES boards(project_id,id) ON DELETE RESTRICT)`);
  await q.query(`CREATE INDEX idx_sprints_board_state ON sprints(board_id,state)`);
  await q.query(`CREATE UNIQUE INDEX uq_sprints_active_board ON sprints(board_id) WHERE state='ACTIVE'`);
  await q.query(`CREATE TABLE sprint_issues(id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),sprint_id uuid NOT NULL,project_id uuid NOT NULL,issue_id uuid NOT NULL,position integer NOT NULL CHECK(position>=0),added_at timestamptz NOT NULL DEFAULT now(),UNIQUE(sprint_id,issue_id),UNIQUE(sprint_id,position),FOREIGN KEY(project_id,sprint_id) REFERENCES sprints(project_id,id) ON DELETE CASCADE,FOREIGN KEY(project_id,issue_id) REFERENCES issues(project_id,id) ON DELETE RESTRICT)`);
  await q.query(`CREATE INDEX idx_sprint_issues_issue ON sprint_issues(issue_id)`);
 }
 async down(q:QueryRunner):Promise<void>{
  await q.query(`DROP TABLE sprint_issues`);await q.query(`DROP TABLE sprints`);await q.query(`ALTER TABLE boards DROP CONSTRAINT uq_boards_project_id`);
 }
}
