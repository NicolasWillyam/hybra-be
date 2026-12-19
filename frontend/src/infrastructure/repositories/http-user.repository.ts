import type {
  PaginatedResult,
  PaginationParams,
} from "@/shared/types/pagination.types";
import type { User } from "@/domain/entities/user.entity";
import type {
  UpdateProfileInput,
  UpdateUserInput,
  UserRepository,
} from "@/domain/repositories/user.repository";
import type {
  UserDto,
  UserProfileDto,
} from "@/infrastructure/mappers/user.mapper";
import { UserMapper } from "@/infrastructure/mappers/user.mapper";
import { BaseApiRepository } from "./base-api.client";
import { ApiError } from "../http/http-client";

interface UserListResponseDto {
  items: UserDto[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export class HttpUserRepository
  extends BaseApiRepository
  implements UserRepository
{
  async getMe(): Promise<User> {
    return this.getUserWithProfile("/users/me");
  }

  async getUsers(
    params: PaginationParams = {},
  ): Promise<PaginatedResult<User>> {
    const page = params.page ?? 1;
    const limit = params.limit ?? 20;
    const response = await this.get<UserListResponseDto>(
      `/users?page=${page}&limit=${limit}`,
    );
    let items = response.items.map((user) => UserMapper.toDomain(user));
    if (params.search) {
      const query = params.search.toLocaleLowerCase();
      items = items.filter(
        (user) =>
          user.fullName.toLocaleLowerCase().includes(query) ||
          user.email.toLocaleLowerCase().includes(query),
      );
    }
    return {
      items,
      total: response.total,
      page: response.page,
      limit: response.limit,
    };
  }

  getUserById(id: string): Promise<User> {
    return this.getUserWithProfile(`/users/${encodeURIComponent(id)}`);
  }

  async updateUser(id: string, input: UpdateUserInput): Promise<User> {
    const user = await this.patch<UserDto>(
      `/users/${encodeURIComponent(id)}`,
      input,
    );
    return UserMapper.toDomain(user);
  }

  async updateProfile(id: string, input: UpdateProfileInput): Promise<User> {
    const profile = await this.patch<UserProfileDto>(
      `/users/${encodeURIComponent(id)}/profile`,
      input,
    );
    const currentUser = await this.get<UserDto>("/users/me");
    const user = currentUser.id === id
      ? currentUser
      : await this.get<UserDto>(`/users/${encodeURIComponent(id)}`);
    return UserMapper.toDomain(user, profile);
  }

  async changePassword(
    currentPassword: string,
    newPassword: string,
  ): Promise<void> {
    await this.patch<void>("/users/me/password", {
      currentPassword,
      newPassword,
    });
  }

  async deleteUser(id: string): Promise<void> {
    await this.delete<void>(`/users/${encodeURIComponent(id)}`);
  }

  private async getUserWithProfile(path: string): Promise<User> {
    const user = await this.get<UserDto>(path);
    let profile: UserProfileDto | null = null;
    try {
      profile = await this.get<UserProfileDto>(
        `/users/${encodeURIComponent(user.id)}/profile`,
      );
    } catch (error) {
      if (!(error instanceof ApiError) || error.status !== 404) throw error;
      // The user DTO remains usable when no optional profile record exists.
    }
    return UserMapper.toDomain(user, profile);
  }
}
