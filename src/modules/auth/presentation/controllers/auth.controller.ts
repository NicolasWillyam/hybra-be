import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';

import { RegisterUserUseCase } from '../../application/use-cases/register-user.use-case';
import { LoginUseCase } from '../../application/use-cases/login.use-case';
import { RefreshSessionUseCase } from '../../application/use-cases/refresh-session.use-case';
import { LogoutSessionUseCase } from '../../application/use-cases/logout-session.use-case';
import { ForgotPasswordUseCase } from '../../application/use-cases/forgot-password.use-case';
import { ResetPasswordUseCase } from '../../application/use-cases/reset-password.use-case';
import { VerifyEmailUseCase } from '../../application/use-cases/verify-email.use-case';
import { ResendVerificationUseCase } from '../../application/use-cases/resend-verification.use-case';
import { RequestRegistrationOtpUseCase } from '../../application/use-cases/request-registration-otp.use-case';
import { VerifyRegistrationOtpUseCase } from '../../application/use-cases/verify-registration-otp.use-case';
import { ResendRegistrationOtpUseCase } from '../../application/use-cases/resend-registration-otp.use-case';
import { CompleteRegistrationUseCase } from '../../application/use-cases/complete-registration.use-case';

import { RegisterDto } from '../dto/register.dto';
import { RegisterResponseDto } from '../dto/register-response.dto';
import { LoginDto } from '../dto/login.dto';
import { AuthTokenResponseDto } from '../dto/auth-token-response.dto';
import { RefreshDto } from '../dto/refresh.dto';
import { ForgotPasswordDto } from '../dto/forgot-password.dto';
import { ResetPasswordDto } from '../dto/reset-password.dto';
import { VerifyEmailDto } from '../dto/verify-email.dto';
import { ResendVerificationDto } from '../dto/resend-verification.dto';
import { RequestRegistrationOtpDto } from '../dto/request-registration-otp.dto';
import { VerifyRegistrationOtpDto } from '../dto/verify-registration-otp.dto';
import { ResendRegistrationOtpDto } from '../dto/resend-registration-otp.dto';
import { CompleteRegistrationDto } from '../dto/complete-registration.dto';

import { JwtAuthGuard } from '../http/guards/jwt-auth-guard';
import { CurrentUser } from '../http/decorators/current-user.decorator';

import { PermissionGuard } from '../../../authorization/presentation/guards/permission.guard';
import { RequirePermission } from '../../../authorization/presentation/decorators/require-permission.decorator';

import { type CurrentUserModel } from '../../application/models/current-user.model';
import { type AuthenticatedUser } from '../../application/models/authenticated-user';

@Controller('auth')
@ApiTags('Authentication')
export class AuthController {
  constructor(
    private readonly registerUserUseCase: RegisterUserUseCase,
    private readonly loginUseCase: LoginUseCase,
    private readonly refreshSessionUseCase: RefreshSessionUseCase,
    private readonly logoutSessionUseCase: LogoutSessionUseCase,
    private readonly forgotPasswordUseCase: ForgotPasswordUseCase,
    private readonly resetPasswordUseCase: ResetPasswordUseCase,
    private readonly verifyEmailUseCase: VerifyEmailUseCase,
    private readonly resendVerificationUseCase: ResendVerificationUseCase,
    private readonly requestRegistrationOtp: RequestRegistrationOtpUseCase,
    private readonly verifyRegistrationOtp: VerifyRegistrationOtpUseCase,
    private readonly resendRegistrationOtp: ResendRegistrationOtpUseCase,
    private readonly completeRegistration: CompleteRegistrationUseCase,
  ) {}

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  async register(@Body() dto: RegisterDto): Promise<RegisterResponseDto> {
    const result = await this.registerUserUseCase.execute({
      email: dto.email,
      password: dto.password,
      username: dto.username,
    });

    return RegisterResponseDto.fromDomain(result.user);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() dto: LoginDto,
    @Req() request: Request,
  ): Promise<AuthTokenResponseDto> {
    const result = await this.loginUseCase.execute({
      email: dto.email,
      password: dto.password,
      ipAddress: this.getClientIp(request),
      userAgent: request.headers['user-agent'],
    });

    console.log(result);

    return new AuthTokenResponseDto(result);
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(@Body() dto: RefreshDto): Promise<AuthTokenResponseDto> {
    const result = await this.refreshSessionUseCase.execute({
      refreshToken: dto.refreshToken,
    });

    return new AuthTokenResponseDto(result);
  }

  @Post('logout')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  async logout(@CurrentUser() user: CurrentUserModel): Promise<void> {
    await this.logoutSessionUseCase.execute({
      sessionId: user.sessionId,
    });
  }

  @Post('forgot-password')
  @HttpCode(HttpStatus.ACCEPTED)
  async forgotPassword(@Body() dto: ForgotPasswordDto): Promise<void> {
    await this.forgotPasswordUseCase.execute({
      email: dto.email,
    });
  }

  @Post('reset-password')
  @HttpCode(HttpStatus.NO_CONTENT)
  async resetPassword(@Body() dto: ResetPasswordDto): Promise<void> {
    await this.resetPasswordUseCase.execute({
      token: dto.token,
      newPassword: dto.newPassword,
    });
  }

  @Post('verify-email')
  @HttpCode(HttpStatus.NO_CONTENT)
  async verifyEmail(@Body() dto: VerifyEmailDto): Promise<void> {
    await this.verifyEmailUseCase.execute({
      token: dto.token,
    });
  }

  @Post('resend-verification')
  @HttpCode(HttpStatus.ACCEPTED)
  async resendVerification(@Body() dto: ResendVerificationDto): Promise<void> {
    await this.resendVerificationUseCase.execute({
      email: dto.email,
    });
  }

  @Get('me')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  async getMe(
    @CurrentUser() user: CurrentUserModel,
  ): Promise<CurrentUserModel> {
    return user;
  }

  @Get('users')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, PermissionGuard)
  @RequirePermission('users.read')
  getUsers(@CurrentUser() user: AuthenticatedUser) {
    return {
      message: 'Access granted',
      user,
    };
  }

  private getClientIp(request: Request): string | undefined {
    const forwarded = request.headers['x-forwarded-for'];

    if (typeof forwarded === 'string') {
      return forwarded.split(',')[0].trim();
    }

    return request.ip;
  }

  @Post('register/request-otp')
  @HttpCode(HttpStatus.OK)
  async requestRegistrationOtpHandler(@Body() dto: RequestRegistrationOtpDto) {
    const otp = await this.requestRegistrationOtp.execute(dto);

    console.log(otp);

    return {
      message: 'If this email is eligible, a verification code will be sent.',
    };
  }

  @Post('register/verify-otp')
  @HttpCode(HttpStatus.OK)
  async verifyRegistrationOtpHandler(@Body() dto: VerifyRegistrationOtpDto) {
    return this.verifyRegistrationOtp.execute(dto);
  }

  @Post('register/resend-otp')
  @HttpCode(HttpStatus.OK)
  async resendRegistrationOtpHandler(@Body() dto: ResendRegistrationOtpDto) {
    await this.resendRegistrationOtp.execute(dto);

    return {
      message:
        'If this email is eligible, a new verification code will be sent.',
    };
  }

  @Post('register/complete')
  @HttpCode(HttpStatus.CREATED)
  async completeRegistrationHandler(@Body() dto: CompleteRegistrationDto) {
    return this.completeRegistration.execute(dto);
  }
}
