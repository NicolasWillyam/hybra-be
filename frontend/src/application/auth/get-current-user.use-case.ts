import { AuthRepository } from "@/domain/repositories/auth.repository";

export class GetCurrentUserUseCase {
  constructor(private readonly authRepository: AuthRepository) {}

  execute() {
    return this.authRepository.getMe();
  }
}
