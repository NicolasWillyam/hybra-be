import { forwardRef, Module } from '@nestjs/common';

import { UsersModule } from '../user/infrastructure/persistence/users.module';

import { RegisterUserUseCase } from './application/use-cases/register-user.use-case';

import { Argon2PasswordHasherService } from './infrastructure/crypto/argon2-password-hasher.service';
import { PASSWORD_HASHER } from './application/ports/password-hasher.port';

import { UuidIdGeneratorService } from './infrastructure/id/uuid-id-generator.service';
import { ID_GENERATOR } from './application/ports/id-generator.port';

import { AuthController } from './presentation/controllers/auth.controller';
import { DEVICE_REPOSITORY } from './domain/repositories/device.repository';
import { DataSource } from 'typeorm';
import { DeviceRepositoryImpl } from './infrastructure/persistence/repositories/device.repository.impl';
import { DeviceOrmEntity } from './infrastructure/persistence/entities/device.orm-entity';
import { SESSION_REPOSITORY } from './domain/repositories/session.repository';
import { SessionRepositoryImpl } from './infrastructure/persistence/repositories/session.repository.impl';
import { SessionOrmEntity } from './infrastructure/persistence/entities/session.orm-entity';
import { SESSION_TOKEN_REPOSITORY } from './domain/repositories/session-token.repository';
import { SessionTokenRepositoryImpl } from './infrastructure/persistence/repositories/session-token.repository.impl';
import { SessionTokenOrmEntity } from './infrastructure/persistence/entities/session-token.orm-entity';
import { RefreshTokenGeneratorService } from './infrastructure/crypto/refresh-token-generator.service';
import { REFRESH_TOKEN_GENERATOR } from './application/ports/refresh-token-generator.port';
import { JwtModule } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { JwtAccessTokenService } from './infrastructure/token/jwt-access-token.service';
import { ACCESS_TOKEN_SERVICE } from './application/ports/access-token.port';
import { LoginUseCase } from './application/use-cases/login.use-case';
import { StringValue } from 'ms';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RefreshTokenRotationService } from './application/services/refresh-token-rotation.service';
import { RefreshSessionUseCase } from './application/use-cases/refresh-session.use-case';
import { LogoutSessionUseCase } from './application/use-cases/logout-session.use-case';
import { JwtAuthGuard } from './presentation/http/guards/jwt-auth-guard';
import { SessionAuthenticationService } from './application/services/session-authentication.service';
import { PermissionGuard } from '../authorization/presentation/guards/permission.guard';
import { AuthorizationModule } from '../authorization/infrastructure/authorization.module';
import { SessionController } from './presentation/http/session.controller';
import { ListSessionsUseCase } from './application/use-cases/list-sessions.use-case';
import { GetSessionUseCase } from './application/use-cases/get-session.use-case';
import { RevokeSessionUseCase } from './application/use-cases/revoke-session.use-case';
import { RevokeOtherSessionsUseCase } from './application/use-cases/revoke-other-sessions.use-case';
import { SharedModule } from '../../shared/shared.module';
import { DeviceController } from './presentation/http/device.controller';
import { ListDevicesUseCase } from './application/use-cases/list-devices.use-case';
import { GetDeviceUseCase } from './application/use-cases/get-device.use-case';
import { RevokeDeviceUseCase } from './application/use-cases/revoke-device.use-case';

@Module({
  imports: [
    forwardRef(() => UsersModule),
    AuthorizationModule,
    SharedModule,
    TypeOrmModule.forFeature([
      DeviceOrmEntity,
      SessionOrmEntity,
      SessionTokenOrmEntity,
    ]),
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.getOrThrow<string>('jwt.accessSecret'),
        signOptions: {
          expiresIn: configService.getOrThrow<StringValue>(
            'jwt.accessExpiresIn',
          ),
        },
      }),
    }),
  ],
  controllers: [AuthController, SessionController, DeviceController],
  providers: [
    RegisterUserUseCase,
    LoginUseCase,
    RefreshSessionUseCase,
    LogoutSessionUseCase,

    ListSessionsUseCase,
    GetSessionUseCase,
    RevokeSessionUseCase,
    RevokeOtherSessionsUseCase,

    ListDevicesUseCase,
    GetDeviceUseCase,
    RevokeDeviceUseCase,

    RefreshTokenRotationService,
    SessionAuthenticationService,

    JwtAccessTokenService,
    RefreshTokenGeneratorService,

    JwtAuthGuard,
    PermissionGuard,
    Argon2PasswordHasherService,
    {
      provide: PASSWORD_HASHER,
      useExisting: Argon2PasswordHasherService,
    },

    UuidIdGeneratorService,
    {
      provide: ID_GENERATOR,
      useExisting: UuidIdGeneratorService,
    },

    RefreshTokenGeneratorService,
    {
      provide: REFRESH_TOKEN_GENERATOR,
      useExisting: RefreshTokenGeneratorService,
    },

    JwtAccessTokenService,
    {
      provide: ACCESS_TOKEN_SERVICE,
      useExisting: JwtAccessTokenService,
    },

    {
      provide: DEVICE_REPOSITORY,
      inject: [DataSource],
      useFactory: (dataSource: DataSource) =>
        new DeviceRepositoryImpl(dataSource.getRepository(DeviceOrmEntity)),
    },
    {
      provide: SESSION_REPOSITORY,
      inject: [DataSource],
      useFactory: (dataSource: DataSource) =>
        new SessionRepositoryImpl(dataSource.getRepository(SessionOrmEntity)),
    },
    {
      provide: SESSION_TOKEN_REPOSITORY,
      inject: [DataSource],
      useFactory: (dataSource: DataSource) =>
        new SessionTokenRepositoryImpl(
          dataSource.getRepository(SessionTokenOrmEntity),
        ),
    },
  ],

  exports: [
    JwtAuthGuard,
    PermissionGuard,
    SessionAuthenticationService,
    ACCESS_TOKEN_SERVICE,
  ],
})
export class AuthModule {}
