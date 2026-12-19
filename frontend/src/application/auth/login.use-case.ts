import { AuthRepository, LoginInput } from "@/domain/repositories/auth.repository";

export class LoginUseCase {
  constructor(private readonly authRepository: AuthRepository) {}

  execute(input: LoginInput) {
    return this.authRepository.login(input);
  }
}
