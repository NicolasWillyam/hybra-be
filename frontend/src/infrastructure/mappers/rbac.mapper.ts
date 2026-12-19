import { Permission, Role } from "@/domain/entities/role-permission.entity";

export class RbacMapper {
  static toPermission(dto: Record<string, unknown>): Permission {
    return {
      id: String(dto.id),
      code: String(dto.code ?? dto.name ?? ""),
      name: String(dto.name ?? dto.code ?? ""),
      description: dto.description ? String(dto.description) : undefined,
    };
  }

  static toRole(dto: Record<string, unknown>): Role {
    const rawPerms = Array.isArray(dto.permissions) ? dto.permissions : [];
    return {
      id: String(dto.id),
      name: String(dto.name ?? ""),
      description: dto.description ? String(dto.description) : undefined,
      permissions: rawPerms.map((p) => RbacMapper.toPermission(p as Record<string, unknown>)),
    };
  }
}
