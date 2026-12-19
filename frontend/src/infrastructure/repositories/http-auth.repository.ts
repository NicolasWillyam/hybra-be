import type { AuthTokens } from "@/domain/entities/auth-session.entity";
import type { User } from "@/domain/entities/user.entity";
import type {
  AuthRepository,
  LoginInput,
  RegisterCompleteInput,
  RegisterInput,
} from "@/domain/repositories/auth.repository";
import { tokenStorage } from "@/infrastructure/auth/token-storage";
import type {
  UserDto,
  UserProfileDto,
} from "@/infrastructure/mappers/user.mapper";
import { UserMapper } from "@/infrastructure/mappers/user.mapper";
import { ApiError, type HttpClient } from "../http/http-client";

interface AuthTokenResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
}

interface VerifyRegistrationOtpResponse {
  registrationTicket: string;
  expiresIn: number;
}

export class HttpAuthRepository implements AuthRepository {
  constructor(private readonly http: HttpClient) {}

  async login(input: LoginInput): Promise<{ user: User; tokens: AuthTokens }> {
    const tokens = await this.http.post<AuthTokenResponse>(
      "/auth/login",
      input,
      { skipAuthRefresh: true },
    );
    tokenStorage.save(tokens);

    try {
      return {
        user: await this.getMe(),
        tokens: {
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken,
        },
      };
    } catch (error) {
      tokenStorage.clear();
      throw error;
    }
  }

  async register(input: RegisterInput): Promise<void> {
    await this.http.post("/auth/register", input, { skipAuthRefresh: true });
  }

  async refresh(
    refreshToken = tokenStorage.getRefreshToken() ?? undefined,
  ): Promise<AuthTokens> {
    if (!refreshToken)
      throw new Error("Your session has expired. Please log in again.");

    const tokens = await this.http.post<AuthTokenResponse>(
      "/auth/refresh",
      { refreshToken },
      { skipAuthRefresh: true },
    );
    tokenStorage.save(tokens);
    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    };
  }

  async logout(): Promise<void> {
    try {
      await this.http.post<void>("/auth/logout");
    } finally {
      tokenStorage.clear();
    }
  }

  async getMe(): Promise<User> {
    const dto = await this.http.get<UserDto>("/users/me");
    let profile: UserProfileDto | null = null;
    try {
      profile = await this.http.get<UserProfileDto>(
        `/users/${encodeURIComponent(dto.id)}/profile`,
      );
    } catch (error) {
      if (!(error instanceof ApiError) || error.status !== 404) {
        throw error;
      }
      // The user endpoint remains sufficient when a profile has not been created.
    }
    return UserMapper.toDomain(dto, profile);
  }

  async forgotPassword(email: string): Promise<void> {
    await this.http.post(
      "/auth/forgot-password",
      { email },
      { skipAuthRefresh: true },
    );
  }

  async resetPassword(token: string, newPassword: string): Promise<void> {
    await this.http.post(
      "/auth/reset-password",
      { token, newPassword },
      { skipAuthRefresh: true },
    );
  }

  async verifyEmail(token: string): Promise<void> {
    await this.http.post(
      "/auth/verify-email",
      { token },
      { skipAuthRefresh: true },
    );
  }

  async resendVerification(email: string): Promise<void> {
    await this.http.post(
      "/auth/resend-verification",
      { email },
      { skipAuthRefresh: true },
    );
  }

  async requestRegisterOtp(email: string): Promise<void> {
    await this.http.post(
      "/auth/register/request-otp",
      { email },
      { skipAuthRefresh: true },
    );
  }

  async verifyRegisterOtp(email: string, otp: string): Promise<string> {
    const result = await this.http.post<VerifyRegistrationOtpResponse>(
      "/auth/register/verify-otp",
      { email, otp },
      { skipAuthRefresh: true },
    );
    if (!result.registrationTicket)
      throw new Error("The API did not return a registration ticket.");
    return result.registrationTicket;
  }

  async resendRegisterOtp(email: string): Promise<void> {
    await this.http.post(
      "/auth/register/resend-otp",
      { email },
      { skipAuthRefresh: true },
    );
  }

  async completeRegistration(input: RegisterCompleteInput): Promise<void> {
    await this.http.post<unknown>(
      "/auth/register/complete",
      {
        registrationTicket: input.registrationTicket,
        username: input.username,
        password: input.password,
      },
      { skipAuthRefresh: true },
    );
  }
}
