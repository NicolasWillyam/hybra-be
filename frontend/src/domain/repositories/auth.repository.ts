import { AuthTokens } from "../entities/auth-session.entity";
import { User } from "../entities/user.entity";

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput {
  email: string;
  password: string;
  username?: string;
}

export interface RegisterCompleteInput {
  registrationTicket: string;
  email?: string;
  username: string;
  password: string;
}

export interface AuthRepository {
  login(input: LoginInput): Promise<{ user: User; tokens: AuthTokens }>;
  register(input: RegisterInput): Promise<void>;
  refresh(refreshToken?: string): Promise<AuthTokens>;
  logout(): Promise<void>;
  getMe(): Promise<User>;
  forgotPassword(email: string): Promise<void>;
  resetPassword(token: string, newPassword: string): Promise<void>;
  verifyEmail(token: string): Promise<void>;
  resendVerification(email: string): Promise<void>;
  requestRegisterOtp(email: string): Promise<void>;
  verifyRegisterOtp(email: string, otp: string): Promise<string>;
  resendRegisterOtp(email: string): Promise<void>;
  completeRegistration(
    input: RegisterCompleteInput,
  ): Promise<void>;
}
