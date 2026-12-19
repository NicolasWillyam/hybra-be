import { AssigneeSummary } from "@/domain/entities/user.entity";
import { UserRepository } from "@/domain/repositories/user.repository";

export class ListAssigneesUseCase {
  constructor(private readonly userRepository: UserRepository) {}

  async execute(search?: string): Promise<AssigneeSummary[]> {
    const result = await this.userRepository.getUsers({ page: 1, limit: 100, search });
    return result.items
      .filter((u) => u.isActive)
      .map((u) => ({
        id: u.id,
        fullName: u.fullName,
        email: u.email,
        avatarUrl: u.avatarUrl,
      }));
  }
}
