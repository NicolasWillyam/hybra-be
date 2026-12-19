import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateBoardTables1793400000000 implements MigrationInterface {
  name = 'CreateBoardTables1793400000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "boards" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "project_id" uuid NOT NULL REFERENCES "projects"("id") ON DELETE RESTRICT,
        "name" varchar(120) NOT NULL,
        "description" text,
        "type" varchar(20) NOT NULL CHECK ("type" IN ('SCRUM', 'KANBAN')),
        "is_default" boolean NOT NULL DEFAULT false,
        "created_by" uuid NOT NULL REFERENCES "users"("id") ON DELETE RESTRICT,
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now()
      )
    `);
    await queryRunner.query(`CREATE INDEX "idx_boards_project_id" ON "boards" ("project_id")`);
    await queryRunner.query(`CREATE UNIQUE INDEX "uq_boards_default_type" ON "boards" ("project_id", "type") WHERE "is_default" = true`);

    await queryRunner.query(`
      CREATE TABLE "board_columns" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "board_id" uuid NOT NULL REFERENCES "boards"("id") ON DELETE CASCADE,
        "name" varchar(120) NOT NULL,
        "status_id" uuid NOT NULL,
        "position" integer NOT NULL CHECK ("position" >= 0),
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "uq_board_columns_position" UNIQUE ("board_id", "position"),
        CONSTRAINT "uq_board_columns_status" UNIQUE ("board_id", "status_id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "board_filters" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "board_id" uuid NOT NULL REFERENCES "boards"("id") ON DELETE CASCADE,
        "name" varchar(120) NOT NULL,
        "query" jsonb NOT NULL,
        "is_default" boolean NOT NULL DEFAULT false,
        "created_at" timestamptz NOT NULL DEFAULT now(),
        "updated_at" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "chk_board_filters_query_object" CHECK (jsonb_typeof("query") = 'object')
      )
    `);
    await queryRunner.query(`CREATE INDEX "idx_board_filters_board_id" ON "board_filters" ("board_id")`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "board_filters"`);
    await queryRunner.query(`DROP TABLE "board_columns"`);
    await queryRunner.query(`DROP TABLE "boards"`);
  }
}
