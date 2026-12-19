import { UpdateProfileInput, UserRepository } from "@/domain/repositories/user.repository";

export class UpdateProfileUseCase {
  constructor(private readonly userRepository: UserRepository) {}

  execute(userId: string, input: UpdateProfileInput) {
    return this.userRepository.updateProfile(userId, input);
  }
}
