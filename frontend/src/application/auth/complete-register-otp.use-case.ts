import type {
  AuthRepository,
  RegisterCompleteInput,
} from "@/domain/repositories/auth.repository";

export class CompleteRegistrationUseCase {
  constructor(private readonly authRepository: AuthRepository) {}

  execute(input: RegisterCompleteInput): Promise<void> {
    return this.authRepository.completeRegistration({
      registrationTicket: input.registrationTicket,
      username: input.username.trim(),
      password: input.password,
    });
  }
}
