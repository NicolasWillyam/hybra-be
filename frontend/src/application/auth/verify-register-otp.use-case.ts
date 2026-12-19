import type { AuthRepository } from "@/domain/repositories/auth.repository";

export class VerifyRegisterOtpUseCase {
  constructor(private readonly authRepository: AuthRepository) {}

  execute(email: string, otp: string): Promise<string> {
    return this.authRepository.verifyRegisterOtp(email.trim(), otp.trim());
  }
}
