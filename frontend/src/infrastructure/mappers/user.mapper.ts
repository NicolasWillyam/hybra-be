import { User } from "@/domain/entities/user.entity";

export interface UserDto {
  id: string;
  email: string;
  username: string | null;
  status: string;
  emailVerified: boolean;
  emailVerifiedAt: string | null;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UserProfileDto {
  userId: string;
  firstName: string | null;
  lastName: string | null;
  displayName: string | null;
  avatarUrl: string | null;
  phone: string | null;
  timezone: string | null;
  locale: string | null;
  dateOfBirth: string | null;
  createdAt: string;
  updatedAt: string;
}

export class UserMapper {
  static toDomain(dto: UserDto, profile?: UserProfileDto | null): User {
    const fullName =
      profile?.displayName?.trim() ||
      [profile?.firstName, profile?.lastName].filter(Boolean).join(" ") ||
      dto.username ||
      dto.email.split("@")[0];

    return {
      id: dto.id,
      email: dto.email,
      fullName,
      avatarUrl: profile?.avatarUrl ?? undefined,
      isActive: dto.status === "ACTIVE",
      isEmailVerified: dto.emailVerified,
      roles: [],
      permissions: [],
    };
  }
}
