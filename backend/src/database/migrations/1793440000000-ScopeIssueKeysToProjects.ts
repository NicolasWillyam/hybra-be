import { MigrationInterface, QueryRunner } from 'typeorm';

export class ScopeIssueKeysToProjects1793440000000
  implements MigrationInterface
{
  name = 'ScopeIssueKeysToProjects1793440000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "issues" DROP CONSTRAINT IF EXISTS "issues_issue_key_key"`,
    );
    await queryRunner.query(`DROP INDEX IF EXISTS "uq_issues_issue_key"`);
    await queryRunner.query(`
      CREATE UNIQUE INDEX "uq_issues_project_key"
      ON "issues" ("project_id", "issue_key")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const duplicates = await queryRunner.query(`
      SELECT "issue_key" FROM "issues"
      GROUP BY "issue_key" HAVING COUNT(*) > 1 LIMIT 1
    `);
    if (duplicates.length > 0) {
      throw new Error(
        'Cannot revert project-scoped Issue keys while duplicate Issue keys exist across Projects.',
      );
    }
    await queryRunner.query(`DROP INDEX "uq_issues_project_key"`);
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_issues_issue_key" ON "issues" ("issue_key")`,
    );
  }
}
