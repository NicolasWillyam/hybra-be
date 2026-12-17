import { Logger, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

import { configuration, envValidationSchema } from './config';
import { createDatabaseConfig } from './database/database.config';
import { AppConfig } from './config/configuration';
import { UsersModule } from './modules/user/infrastructure/persistence/users.module';
import { AuthModule } from './modules/auth/auth.module';
import { UNIT_OF_WORK } from './shared/application/transaction/unit-of-work';
import { TypeOrmUnitOfWork } from './shared/infrastructure/database/typeorm-unit-of-work.service';
import { SharedModule } from './shared/shared.module';
import { AuthorizationModule } from './modules/authorization/infrastructure/authorization.module';
import { AuditLogModule } from './modules/audit-log/audit-log.module';
import { ProjectModule } from './modules/project/project.module';
import { WorkspaceModule } from './modules/workspace/workspace.module';
import { BoardModule } from './modules/board/board.module';
import { IssueModule } from './modules/issue/issue.module';
import { SprintModule } from './modules/sprint/sprint.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      load: [configuration],
      validationSchema: envValidationSchema,
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const logger = new Logger('DatabaseBootstrap');

        const databaseConfig = configService.get('database', {
          infer: true,
        });

        logger.log(
          `Connecting to database at ${databaseConfig.host}:${databaseConfig.port}`,
        );

        return createDatabaseConfig(databaseConfig);
      },
    }),

    SharedModule,
    UsersModule,
    AuthModule,
    AuthorizationModule,
    ProjectModule,
    WorkspaceModule,
    BoardModule,
    IssueModule,
    SprintModule,
    AuditLogModule,
  ],
  providers: [
    {
      provide: UNIT_OF_WORK,
      useClass: TypeOrmUnitOfWork,
    },
  ],
})
export class AppModule {}
