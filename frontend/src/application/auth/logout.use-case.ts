import { AuthRepository } from "@/domain/repositories/auth.repository";

export class LogoutUseCase {
  constructor(private readonly authRepository: AuthRepository) {}

  execute() {
    return this.authRepository.logout();
  }
}
