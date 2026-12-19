import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateIssueTables1793410000000 implements MigrationInterface {
  name = 'CreateIssueTables1793410000000';
  async up(q: QueryRunner): Promise<void> {
    await q.query(`CREATE TABLE issue_types (id uuid PRIMARY KEY DEFAULT uuid_generate_v4(), project_id uuid NOT NULL REFERENCES projects(id) ON DELETE CASCADE, name varchar(80) NOT NULL, description text, category varchar(20) NOT NULL CHECK (category IN ('EPIC','STORY','TASK','BUG','SUBTASK')), icon varchar(100), color varchar(20), position integer NOT NULL DEFAULT 0, is_subtask boolean NOT NULL DEFAULT false, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(), UNIQUE(project_id,id), UNIQUE(project_id,name))`);
    await q.query(`CREATE TABLE issue_statuses (id uuid PRIMARY KEY DEFAULT uuid_generate_v4(), project_id uuid NOT NULL REFERENCES projects(id) ON DELETE CASCADE, name varchar(80) NOT NULL, category varchar(20) NOT NULL CHECK (category IN ('TO_DO','IN_PROGRESS','DONE')), color varchar(20), position integer NOT NULL DEFAULT 0, is_initial boolean NOT NULL DEFAULT false, is_final boolean NOT NULL DEFAULT false, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(), UNIQUE(project_id,id), UNIQUE(project_id,name))`);
    await q.query(`CREATE UNIQUE INDEX uq_issue_status_initial ON issue_statuses(project_id) WHERE is_initial = true`);
    await q.query(`CREATE TABLE issue_priorities (id uuid PRIMARY KEY DEFAULT uuid_generate_v4(), project_id uuid NOT NULL REFERENCES projects(id) ON DELETE CASCADE, name varchar(40) NOT NULL, level integer NOT NULL, color varchar(20), position integer NOT NULL DEFAULT 0, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(), UNIQUE(project_id,id), UNIQUE(project_id,name), UNIQUE(project_id,level))`);
    await q.query(`CREATE TABLE issue_number_counters (project_id uuid PRIMARY KEY REFERENCES projects(id) ON DELETE CASCADE, last_number integer NOT NULL DEFAULT 0 CHECK (last_number >= 0))`);
    await q.query(`
      CREATE TABLE issues (
        id uuid PRIMARY KEY DEFAULT uuid_generate_v4(), project_id uuid NOT NULL REFERENCES projects(id) ON DELETE RESTRICT,
        issue_number integer NOT NULL CHECK (issue_number > 0), issue_key varchar(80) NOT NULL,
        summary varchar(255) NOT NULL, description text, issue_type_id uuid NOT NULL, status_id uuid NOT NULL, priority_id uuid NOT NULL,
        assignee_id uuid REFERENCES users(id) ON DELETE SET NULL, reporter_id uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
        parent_issue_id uuid, due_date date, story_points numeric(10,2) CHECK (story_points IS NULL OR story_points >= 0),
        estimate_seconds integer CHECK (estimate_seconds IS NULL OR estimate_seconds >= 0), resolved_at timestamptz,
        created_by uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT, updated_by uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
        deleted_at timestamptz, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
        UNIQUE(project_id,issue_number), UNIQUE(issue_key), UNIQUE(project_id,id),
        FOREIGN KEY(project_id,issue_type_id) REFERENCES issue_types(project_id,id) ON DELETE RESTRICT,
        FOREIGN KEY(project_id,status_id) REFERENCES issue_statuses(project_id,id) ON DELETE RESTRICT,
        FOREIGN KEY(project_id,priority_id) REFERENCES issue_priorities(project_id,id) ON DELETE RESTRICT,
        FOREIGN KEY(project_id,parent_issue_id) REFERENCES issues(project_id,id) ON DELETE RESTRICT
      )
    `);
    await q.query(`CREATE INDEX idx_issues_project_created ON issues(project_id,created_at DESC) WHERE deleted_at IS NULL`);
    await q.query(`CREATE INDEX idx_issues_project_status ON issues(project_id,status_id) WHERE deleted_at IS NULL`);
    await q.query(`CREATE INDEX idx_issues_project_assignee ON issues(project_id,assignee_id) WHERE deleted_at IS NULL`);
    await q.query(`CREATE TABLE issue_comments (id uuid PRIMARY KEY DEFAULT uuid_generate_v4(), issue_id uuid NOT NULL REFERENCES issues(id) ON DELETE RESTRICT, author_id uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT, content text NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now())`);
    await q.query(`CREATE INDEX idx_issue_comments_issue ON issue_comments(issue_id,created_at)`);
    await q.query(`CREATE TABLE issue_labels (id uuid PRIMARY KEY DEFAULT uuid_generate_v4(), project_id uuid NOT NULL REFERENCES projects(id) ON DELETE CASCADE, name varchar(80) NOT NULL, normalized_name varchar(80) NOT NULL, color varchar(20), created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(), UNIQUE(project_id,id))`);
    await q.query(`CREATE UNIQUE INDEX uq_issue_labels_project_name ON issue_labels(project_id,normalized_name)`);
    await q.query(`CREATE TABLE issue_label_assignments (id uuid PRIMARY KEY DEFAULT uuid_generate_v4(), project_id uuid NOT NULL, issue_id uuid NOT NULL, label_id uuid NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(issue_id,label_id), FOREIGN KEY(project_id,issue_id) REFERENCES issues(project_id,id) ON DELETE CASCADE, FOREIGN KEY(project_id,label_id) REFERENCES issue_labels(project_id,id) ON DELETE RESTRICT)`);
    await q.query(`CREATE INDEX idx_issue_label_assignments_label ON issue_label_assignments(label_id)`);
    await q.query(`CREATE TABLE issue_links (id uuid PRIMARY KEY DEFAULT uuid_generate_v4(), project_id uuid NOT NULL, source_issue_id uuid NOT NULL, target_issue_id uuid NOT NULL, link_type varchar(24) NOT NULL CHECK (link_type IN ('BLOCKS','RELATES_TO','DUPLICATES')), created_by uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT, created_at timestamptz NOT NULL DEFAULT now(), CHECK(source_issue_id <> target_issue_id), UNIQUE(source_issue_id,target_issue_id,link_type), FOREIGN KEY(project_id,source_issue_id) REFERENCES issues(project_id,id) ON DELETE CASCADE, FOREIGN KEY(project_id,target_issue_id) REFERENCES issues(project_id,id) ON DELETE CASCADE)`);
    await q.query(`CREATE TABLE issue_worklogs (id uuid PRIMARY KEY DEFAULT uuid_generate_v4(), issue_id uuid NOT NULL REFERENCES issues(id) ON DELETE RESTRICT, user_id uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT, time_spent_seconds integer NOT NULL CHECK (time_spent_seconds > 0), started_at timestamptz NOT NULL, description text, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now())`);
    await q.query(`CREATE INDEX idx_issue_worklogs_issue_started ON issue_worklogs(issue_id,started_at DESC)`);

    await q.query(`ALTER TABLE board_columns ADD CONSTRAINT fk_board_columns_status FOREIGN KEY(status_id) REFERENCES issue_statuses(id) ON DELETE RESTRICT`);
    await q.query(`INSERT INTO issue_number_counters(project_id,last_number) SELECT id,0 FROM projects ON CONFLICT DO NOTHING`);
    await q.query(`INSERT INTO issue_types(project_id,name,category,position,is_subtask) SELECT p.id,v.name,v.category,v.pos,v.sub FROM projects p CROSS JOIN (VALUES ('Epic','EPIC',0,false),('Story','STORY',1,false),('Task','TASK',2,false),('Bug','BUG',3,false),('Sub-task','SUBTASK',4,true)) v(name,category,pos,sub) ON CONFLICT(project_id,name) DO NOTHING`);
    await q.query(`INSERT INTO issue_statuses(project_id,name,category,color,position,is_initial,is_final) SELECT p.id,v.name,v.category,v.color,v.pos,v.initial,v.final FROM projects p CROSS JOIN (VALUES ('To Do','TO_DO','#42526E',0,true,false),('In Progress','IN_PROGRESS','#0052CC',1,false,false),('Done','DONE','#00875A',2,false,true)) v(name,category,color,pos,initial,final) ON CONFLICT(project_id,name) DO NOTHING`);
    await q.query(`INSERT INTO issue_priorities(project_id,name,level,color,position) SELECT p.id,v.name,v.level,v.color,v.pos FROM projects p CROSS JOIN (VALUES ('Highest',5,'#DE350B',0),('High',4,'#FF5630',1),('Medium',3,'#FFAB00',2),('Low',2,'#36B37E',3),('Lowest',1,'#0065FF',4)) v(name,level,color,pos) ON CONFLICT(project_id,name) DO NOTHING`);
  }
  async down(q: QueryRunner): Promise<void> {
    await q.query(`ALTER TABLE board_columns DROP CONSTRAINT IF EXISTS fk_board_columns_status`);
    await q.query(`DROP TABLE issue_worklogs, issue_links, issue_label_assignments, issue_labels, issue_comments, issues, issue_number_counters, issue_priorities, issue_statuses, issue_types`);
  }
}
