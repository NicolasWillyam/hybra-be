import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableCheck,
  TableForeignKey,
  TableIndex,
} from 'typeorm';

// Keep this after the identity migration, which creates the referenced users table.
export class CreateWorkspaces1792827099990 implements MigrationInterface {
  name = 'CreateWorkspaces1792827099990';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'workspaces',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
          },
          {
            name: 'owner_id',
            type: 'uuid',
            isNullable: false,
          },
          {
            name: 'name',
            type: 'varchar',
            length: '120',
            isNullable: false,
          },
          {
            name: 'slug',
            type: 'varchar',
            length: '150',
            isNullable: false,
          },
          {
            name: 'status',
            type: 'varchar',
            length: '20',
            default: "'ACTIVE'",
            isNullable: false,
          },
          {
            name: 'created_at',
            type: 'timestamptz',
            default: 'CURRENT_TIMESTAMP',
            isNullable: false,
          },
          {
            name: 'updated_at',
            type: 'timestamptz',
            default: 'CURRENT_TIMESTAMP',
            isNullable: false,
          },
        ],
        checks: [
          new TableCheck({
            name: 'CHK_workspaces_status',
            expression: `"status" IN ('ACTIVE', 'ARCHIVED')`,
          }),
        ],
        foreignKeys: [
          new TableForeignKey({
            name: 'FK_workspaces_owner',
            columnNames: ['owner_id'],
            referencedTableName: 'users',
            referencedColumnNames: ['id'],
            onDelete: 'RESTRICT',
          }),
        ],
      }),
      true,
    );

    await queryRunner.createIndex(
      'workspaces',
      new TableIndex({
        name: 'UQ_workspaces_owner_id',
        columnNames: ['owner_id'],
        isUnique: true,
      }),
    );

    await queryRunner.createIndex(
      'workspaces',
      new TableIndex({
        name: 'UQ_workspaces_slug',
        columnNames: ['slug'],
        isUnique: true,
      }),
    );

    await queryRunner.createTable(
      new Table({
        name: 'workspace_members',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
          },
          {
            name: 'workspace_id',
            type: 'uuid',
            isNullable: false,
          },
          {
            name: 'user_id',
            type: 'uuid',
            isNullable: false,
          },
          {
            name: 'role',
            type: 'varchar',
            length: '20',
            isNullable: false,
          },
          {
            name: 'joined_at',
            type: 'timestamptz',
            default: 'CURRENT_TIMESTAMP',
            isNullable: false,
          },
          {
            name: 'created_at',
            type: 'timestamptz',
            default: 'CURRENT_TIMESTAMP',
            isNullable: false,
          },
          {
            name: 'updated_at',
            type: 'timestamptz',
            default: 'CURRENT_TIMESTAMP',
            isNullable: false,
          },
        ],
        checks: [
          new TableCheck({
            name: 'CHK_workspace_members_role',
            expression: `"role" IN ('OWNER', 'ADMIN', 'MEMBER')`,
          }),
        ],
        foreignKeys: [
          new TableForeignKey({
            name: 'FK_workspace_members_workspace',
            columnNames: ['workspace_id'],
            referencedTableName: 'workspaces',
            referencedColumnNames: ['id'],
            onDelete: 'CASCADE',
          }),
          new TableForeignKey({
            name: 'FK_workspace_members_user',
            columnNames: ['user_id'],
            referencedTableName: 'users',
            referencedColumnNames: ['id'],
            onDelete: 'CASCADE',
          }),
        ],
      }),
      true,
    );

    await queryRunner.createIndex(
      'workspace_members',
      new TableIndex({
        name: 'UQ_workspace_members_workspace_user',
        columnNames: ['workspace_id', 'user_id'],
        isUnique: true,
      }),
    );

    await queryRunner.createIndex(
      'workspace_members',
      new TableIndex({
        name: 'IDX_workspace_members_user_id',
        columnNames: ['user_id'],
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('workspace_members', true);
    await queryRunner.dropTable('workspaces', true);
  }
}
