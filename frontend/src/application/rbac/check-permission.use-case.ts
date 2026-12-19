import { User } from "@/domain/entities/user.entity";

export class CheckPermissionUseCase {
  execute(user: User | null, requiredPermission: string): boolean {
    if (!user) return false;
    if (user.roles.includes("ADMIN") || user.roles.includes("SUPER_ADMIN")) return true;
    return user.permissions.includes(requiredPermission);
  }
}
