import type { AuthRepository } from "@/domain/repositories/auth.repository";

export class RequestRegisterOtpUseCase {
  constructor(private readonly authRepository: AuthRepository) {}

  execute(email: string): Promise<void> {
    return this.authRepository.requestRegisterOtp(email.trim());
  }
}
