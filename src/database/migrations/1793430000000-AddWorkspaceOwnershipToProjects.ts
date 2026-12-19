import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Existing Projects are intentionally left unassigned. The current records do
 * not contain a trustworthy Workspace relationship, so operators must map
 * them explicitly before enforcing NOT NULL in a later migration.
 */
export class AddWorkspaceOwnershipToProjects1793430000000
  implements MigrationInterface
{
  name = 'AddWorkspaceOwnershipToProjects1793430000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "projects"
      ADD COLUMN IF NOT EXISTS "style" varchar(30),
      ADD COLUMN IF NOT EXISTS "template_key" varchar(50),
      ADD COLUMN IF NOT EXISTS "access_level" varchar(30),
      ADD COLUMN IF NOT EXISTS "default_assignee" varchar(30)
    `);
    await queryRunner.query(`
      UPDATE "projects" SET
        "style" = COALESCE("style", 'TEAM_MANAGED'),
        "template_key" = COALESCE("template_key", 'SCRUM'),
        "access_level" = COALESCE("access_level", 'OPEN'),
        "default_assignee" = COALESCE("default_assignee", 'UNASSIGNED')
    `);
    await queryRunner.query(`
      ALTER TABLE "projects"
      ALTER COLUMN "style" SET NOT NULL,
      ALTER COLUMN "template_key" SET NOT NULL,
      ALTER COLUMN "access_level" SET NOT NULL,
      ALTER COLUMN "default_assignee" SET NOT NULL
    `);
    await queryRunner.query(
      `ALTER TABLE "projects" ADD COLUMN "workspace_id" uuid`,
    );
    await queryRunner.query(`
      ALTER TABLE "projects"
      ADD CONSTRAINT "FK_projects_workspace"
      FOREIGN KEY ("workspace_id") REFERENCES "workspaces"("id")
      ON DELETE RESTRICT ON UPDATE NO ACTION
    `);
    await queryRunner.query(
      `CREATE INDEX "idx_projects_workspace_id" ON "projects" ("workspace_id")`,
    );
    await queryRunner.query(`DROP INDEX IF EXISTS "uq_projects_key"`);
    await queryRunner.query(`
      CREATE UNIQUE INDEX "uq_projects_workspace_key"
      ON "projects" ("workspace_id", "key")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const duplicates = await queryRunner.query(`
      SELECT "key" FROM "projects"
      GROUP BY "key" HAVING COUNT(*) > 1 LIMIT 1
    `);
    if (duplicates.length > 0) {
      throw new Error(
        'Cannot revert Workspace-scoped project keys while duplicate keys exist across Workspaces.',
      );
    }
    await queryRunner.query(`DROP INDEX "uq_projects_workspace_key"`);
    await queryRunner.query(`CREATE UNIQUE INDEX "uq_projects_key" ON "projects" ("key")`);
    await queryRunner.query(`DROP INDEX "idx_projects_workspace_id"`);
    await queryRunner.query(`ALTER TABLE "projects" DROP CONSTRAINT "FK_projects_workspace"`);
    await queryRunner.query(`ALTER TABLE "projects" DROP COLUMN "workspace_id"`);
  }
}
