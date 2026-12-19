import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddProjectEnterpriseFields1765760000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // This historical migration sorts before CreateProjectTables. Keep it
    // harmless on a fresh database; the forward repair migration adds these
    // fields after projects exists.
    const projectsExist = await queryRunner.hasTable('projects');
    if (!projectsExist) return;

    await queryRunner.query(`
      ALTER TABLE projects
      ADD COLUMN project_type_key VARCHAR(50),
      ADD COLUMN style VARCHAR(30),
      ADD COLUMN template_key VARCHAR(50),
      ADD COLUMN access_level VARCHAR(30),
      ADD COLUMN default_assignee VARCHAR(30)
    `);

    await queryRunner.query(`
      UPDATE projects
      SET
        project_type_key = COALESCE(project_type, 'SOFTWARE'),
        style = 'TEAM_MANAGED',
        template_key = 'SCRUM',
        access_level = 'OPEN',
        default_assignee = 'UNASSIGNED'
    `);

    await queryRunner.query(`
      ALTER TABLE projects
      ALTER COLUMN project_type_key SET NOT NULL,
      ALTER COLUMN style SET NOT NULL,
      ALTER COLUMN template_key SET NOT NULL,
      ALTER COLUMN access_level SET NOT NULL,
      ALTER COLUMN default_assignee SET NOT NULL
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE projects
      DROP COLUMN project_type_key,
      DROP COLUMN style,
      DROP COLUMN template_key,
      DROP COLUMN access_level,
      DROP COLUMN default_assignee
    `);
  }
}
