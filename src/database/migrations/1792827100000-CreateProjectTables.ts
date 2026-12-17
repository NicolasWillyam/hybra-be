import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateProjectTables1792827100000 implements MigrationInterface {
  name = '1792827100000-CreateProjectTables';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "projects" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "key" character varying(20) NOT NULL,
        "name" character varying(150) NOT NULL,
        "description" text,
        "project_type" character varying(50) NOT NULL,
        "lead_id" uuid,
        "url" text,
        "avatar_url" text,
        "status" character varying(32) NOT NULL DEFAULT 'ACTIVE',
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "PK_projects" PRIMARY KEY ("id"),
        CONSTRAINT "FK_projects_lead"
          FOREIGN KEY ("lead_id") REFERENCES "users"("id")
          ON DELETE SET NULL ON UPDATE NO ACTION
      )
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX "uq_projects_key"
      ON "projects" ("key")
    `);

    await queryRunner.query(`
      CREATE INDEX "idx_projects_status"
      ON "projects" ("status")
    `);

    await queryRunner.query(`
      CREATE INDEX "idx_projects_created_at"
      ON "projects" ("created_at")
    `);

    await queryRunner.query(`
      CREATE TABLE "project_members" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "project_id" uuid NOT NULL,
        "user_id" uuid NOT NULL,
        "role" character varying(32) NOT NULL DEFAULT 'DEVELOPER',
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "PK_project_members" PRIMARY KEY ("id"),
        CONSTRAINT "FK_project_members_project"
          FOREIGN KEY ("project_id") REFERENCES "projects"("id")
          ON DELETE CASCADE ON UPDATE NO ACTION,
        CONSTRAINT "FK_project_members_user"
          FOREIGN KEY ("user_id") REFERENCES "users"("id")
          ON DELETE CASCADE ON UPDATE NO ACTION
      )
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX "uq_project_members_project_user"
      ON "project_members" ("project_id", "user_id")
    `);

    await queryRunner.query(`
      CREATE INDEX "idx_project_members_user_id"
      ON "project_members" ("user_id")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP INDEX "public"."idx_project_members_user_id"
    `);

    await queryRunner.query(`
      DROP INDEX "public"."uq_project_members_project_user"
    `);

    await queryRunner.query(`DROP TABLE "project_members"`);

    await queryRunner.query(`
      DROP INDEX "public"."idx_projects_created_at"
    `);

    await queryRunner.query(`
      DROP INDEX "public"."idx_projects_status"
    `);

    await queryRunner.query(`
      DROP INDEX "public"."uq_projects_key"
    `);

    await queryRunner.query(`DROP TABLE "projects"`);
  }
}
