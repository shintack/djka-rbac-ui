import type { AxiosInstance } from "axios";
import type { RbacPermission, RbacRole, RbacUser, UserPermissionItem } from "../types";

export interface RbacApi {
  listPermissions(params?: Record<string, unknown>): Promise<RbacPermission[]>;
  getPermission(id: number): Promise<RbacPermission>;
  createPermission(data: Partial<RbacPermission>): Promise<RbacPermission>;
  updatePermission(id: number, data: Partial<RbacPermission>): Promise<RbacPermission>;
  deletePermission(id: number): Promise<void>;
  listUsers(params?: Record<string, unknown>): Promise<{ data: RbacUser[]; meta: { page: number; limit: number; total: number; total_page: number } }>;
  getUser(id: number): Promise<RbacUser>;
  createUser(data: Record<string, unknown>): Promise<RbacUser>;
  updateUser(id: number, data: Record<string, unknown>): Promise<void>;
  deleteUser(id: number): Promise<void>;
  updateUserStatus(id: number, status: number): Promise<void>;
  listUserOverrides(id: number): Promise<UserPermissionItem[]>;
  syncUserOverrides(id: number, permissionIds: number[]): Promise<void>;
  listRoles(params?: Record<string, unknown>): Promise<RbacRole[]>;
  getRole(id: number): Promise<RbacRole>;
  createRole(data: Record<string, unknown>): Promise<RbacRole>;
  updateRole(id: number, data: Record<string, unknown>): Promise<void>;
  deleteRole(id: number): Promise<void>;
  syncRolePermissions(id: number, permissionIds: number[]): Promise<void>;
  listRoleUsers(id: number, params?: Record<string, unknown>): Promise<{ data: RbacUser[]; meta: { page: number; limit: number; total: number; total_page: number } }>;
  addUserToRole(id: number, userId: number): Promise<void>;
  removeUserFromRole(id: number, userId: number): Promise<void>;
}

export function createRbacApi(api: AxiosInstance, prefix = "/v1/admin"): RbacApi {
  function res<T>(r: any): T {
    return r.data?.data ?? r.data;
  }

  return {
    listPermissions: (params) =>
      api.get(`${prefix}/permissions`, { params }).then(res),
    getPermission: (id) =>
      api.get(`${prefix}/permissions/${id}`).then(res),
    createPermission: (data) =>
      api.post(`${prefix}/permissions`, data).then(res),
    updatePermission: (id, data) =>
      api.put(`${prefix}/permissions/${id}`, data).then(res),
    deletePermission: (id) =>
      api.delete(`${prefix}/permissions/${id}`).then(res),
    listUsers: (params) =>
      api.get(`${prefix}/users`, { params }).then((r) => r.data as any),
    getUser: (id) =>
      api.get(`${prefix}/users/${id}`).then(res),
    createUser: (data) =>
      api.post(`${prefix}/users`, data).then(res),
    updateUser: (id, data) =>
      api.put(`${prefix}/users/${id}`, data).then(res),
    deleteUser: (id) =>
      api.delete(`${prefix}/users/${id}`).then(res),
    updateUserStatus: (id, status) =>
      api.patch(`${prefix}/users/${id}/status`, { status }).then(res),
    listUserOverrides: (id) =>
      api.get(`${prefix}/users/${id}/permissions`).then(res),
    syncUserOverrides: (id, permissionIds) =>
      api.put(`${prefix}/users/${id}/permissions`, { permission_ids: permissionIds }).then(res),
    listRoles: (params) =>
      api.get(`${prefix}/roles`, { params }).then(res),
    getRole: (id) =>
      api.get(`${prefix}/roles/${id}`).then(res),
    createRole: (data) =>
      api.post(`${prefix}/roles`, data).then(res),
    updateRole: (id, data) =>
      api.put(`${prefix}/roles/${id}`, data).then(res),
    deleteRole: (id) =>
      api.delete(`${prefix}/roles/${id}`).then(res),
    syncRolePermissions: (id, permissionIds) =>
      api.post(`${prefix}/roles/${id}/permissions`, { permission_ids: permissionIds }).then(res),
    listRoleUsers: (id, params) =>
      api.get(`${prefix}/roles/${id}/users`, { params }).then((r) => r.data as any),
    addUserToRole: (id, userId) =>
      api.post(`${prefix}/roles/${id}/users`, { user_id: userId }).then(res),
    removeUserFromRole: (id, userId) =>
      api.delete(`${prefix}/roles/${id}/users/${userId}`).then(res),
  };
}
