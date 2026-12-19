import { Permission, Role } from "@/domain/entities/role-permission.entity";
import { RbacRepository } from "@/domain/repositories/rbac.repository";
import { HttpClient } from "../http/http-client";
import { RbacMapper } from "../mappers/rbac.mapper";

export class HttpRbacRepository implements RbacRepository {
  constructor(private readonly http: HttpClient) {}

  async getRoles(): Promise<Role[]> {
    const list = await this.http.get<Record<string, unknown>[]>("/roles");
    return list.map(RbacMapper.toRole);
  }

  async getRoleById(id: string): Promise<Role> {
    const dto = await this.http.get<Record<string, unknown>>(`/roles/${id}`);
    return RbacMapper.toRole(dto);
  }

  async createRole(input: { name: string; description?: string }): Promise<Role> {
    const dto = await this.http.post<Record<string, unknown>>("/roles", input);
    return RbacMapper.toRole(dto);
  }

  async updateRole(id: string, input: { name?: string; description?: string }): Promise<Role> {
    const dto = await this.http.patch<Record<string, unknown>>(`/roles/${id}`, input);
    return RbacMapper.toRole(dto);
  }

  async deleteRole(id: string): Promise<void> {
    await this.http.delete(`/roles/${id}`);
  }

  async getPermissions(): Promise<Permission[]> {
    const list = await this.http.get<Record<string, unknown>[]>("/permissions");
    return list.map(RbacMapper.toPermission);
  }

  async getUserRoles(userId: string): Promise<Role[]> {
    const list = await this.http.get<Record<string, unknown>[]>(`/users/${userId}/roles`);
    return list.map(RbacMapper.toRole);
  }

  async assignUserRole(userId: string, roleId: string): Promise<void> {
    await this.http.post(`/users/${userId}/roles`, { roleId });
  }

  async removeUserRole(userId: string, roleId: string): Promise<void> {
    await this.http.delete(`/users/${userId}/roles/${roleId}`);
  }

  async getRolePermissions(roleId: string): Promise<Permission[]> {
    const list = await this.http.get<Record<string, unknown>[]>(`/roles/${roleId}/permissions`);
    return list.map(RbacMapper.toPermission);
  }

  async setRolePermissions(roleId: string, permissionIds: string[]): Promise<void> {
    await this.http.put(`/roles/${roleId}/permissions`, { permissionIds });
  }
}
