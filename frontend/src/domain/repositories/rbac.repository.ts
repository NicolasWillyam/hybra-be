import { Permission, Role } from "../entities/role-permission.entity";

export interface RbacRepository {
  getRoles(): Promise<Role[]>;
  getRoleById(id: string): Promise<Role>;
  createRole(input: { name: string; description?: string }): Promise<Role>;
  updateRole(id: string, input: { name?: string; description?: string }): Promise<Role>;
  deleteRole(id: string): Promise<void>;
  getPermissions(): Promise<Permission[]>;
  getUserRoles(userId: string): Promise<Role[]>;
  assignUserRole(userId: string, roleId: string): Promise<void>;
  removeUserRole(userId: string, roleId: string): Promise<void>;
  getRolePermissions(roleId: string): Promise<Permission[]>;
  setRolePermissions(roleId: string, permissionIds: string[]): Promise<void>;
}
