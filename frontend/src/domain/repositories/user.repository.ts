import { PaginatedResult, PaginationParams } from "@/shared/types/pagination.types";
import { User } from "../entities/user.entity";

export interface UpdateProfileInput {
  firstName?: string | null;
  lastName?: string | null;
  displayName?: string | null;
  avatarUrl?: string | null;
  phone?: string | null;
  timezone?: string | null;
  locale?: string | null;
  dateOfBirth?: string | null;
}

export interface UpdateUserInput {
  username?: string;
}

export interface UserRepository {
  getMe(): Promise<User>;
  getUsers(params?: PaginationParams): Promise<PaginatedResult<User>>;
  getUserById(id: string): Promise<User>;
  updateUser(id: string, input: UpdateUserInput): Promise<User>;
  updateProfile(id: string, input: UpdateProfileInput): Promise<User>;
  changePassword(currentPassword: string, newPassword: string): Promise<void>;
  deleteUser(id: string): Promise<void>;
}
