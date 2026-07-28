import type { AxiosInstance } from "axios";
import type { RbacPermission, RbacRole, RbacUser, UserPermissionItem } from "./types";

export interface RbacApi {
  listPermissions(params?: Record<string, unknown>): Promise<{ data: RbacPermission[] }>;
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
  listUserOverrides(id: number): Promise<{ data: UserPermissionItem[] }>;
  syncUserOverrides(id: number, permissionIds: number[]): Promise<void>;
  listRoles(params?: Record<string, unknown>): Promise<{ data: RbacRole[] }>;
  getRole(id: number): Promise<RbacRole>;
  createRole(data: Record<string, unknown>): Promise<RbacRole>;
  updateRole(id: number, data: Record<string, unknown>): Promise<void>;
  deleteRole(id: number): Promise<void>;
  syncRolePermissions(id: number, permissionIds: number[]): Promise<void>;
  listRoleUsers(id: number, params?: Record<string, unknown>): Promise<{ data: RbacUser[]; meta: { page: number; limit: number; total: number; total_page: number } }>;
  addUserToRole(id: number, userId: number): Promise<void>;
  removeUserFromRole(id: number, userId: number): Promise<void>;
}

function unwrap<T>(r: { data?: { data?: T } }): T {
  return (r.data?.data ?? r.data) as T;
}

export function createRbacApi(api: AxiosInstance, prefix = "/v1/admin"): RbacApi {
  return {
    listPermissions: (params) =>
      api.get(`${prefix}/permissions`, { params }).then((r) => r.data as { data: RbacPermission[] }),
    getPermission: (id) =>
      api.get(`${prefix}/permissions/${id}`).then(unwrap<RbacPermission>),
    createPermission: (data) =>
      api.post(`${prefix}/permissions`, data).then(unwrap<RbacPermission>),
    updatePermission: (id, data) =>
      api.put(`${prefix}/permissions/${id}`, data).then(unwrap<RbacPermission>),
    deletePermission: (id) =>
      api.delete(`${prefix}/permissions/${id}`).then(unwrap<void>),
    listUsers: (params) =>
      api.get(`${prefix}/users`, { params }).then((r) => r.data as { data: RbacUser[]; meta: { page: number; limit: number; total: number; total_page: number } }),
    getUser: (id) =>
      api.get(`${prefix}/users/${id}`).then(unwrap<RbacUser>),
    createUser: (data) =>
      api.post(`${prefix}/users`, data).then(unwrap<RbacUser>),
    updateUser: (id, data) =>
      api.put(`${prefix}/users/${id}`, data).then(unwrap<void>),
    deleteUser: (id) =>
      api.delete(`${prefix}/users/${id}`).then(unwrap<void>),
    updateUserStatus: (id, status) =>
      api.patch(`${prefix}/users/${id}/status`, { status }).then(unwrap<void>),
    listUserOverrides: (id) =>
      api.get(`${prefix}/users/${id}/permissions`).then((r) => r.data as { data: UserPermissionItem[] }),
    syncUserOverrides: (id, permissionIds) =>
      api.put(`${prefix}/users/${id}/permissions`, { permission_ids: permissionIds }).then(unwrap<void>),
    listRoles: (params) =>
      api.get(`${prefix}/roles`, { params }).then((r) => r.data as { data: RbacRole[] }),
    getRole: (id) =>
      api.get(`${prefix}/roles/${id}`).then(unwrap<RbacRole>),
    createRole: (data) =>
      api.post(`${prefix}/roles`, data).then(unwrap<RbacRole>),
    updateRole: (id, data) =>
      api.put(`${prefix}/roles/${id}`, data).then(unwrap<void>),
    deleteRole: (id) =>
      api.delete(`${prefix}/roles/${id}`).then(unwrap<void>),
    syncRolePermissions: (id, permissionIds) =>
      api.post(`${prefix}/roles/${id}/permissions`, { permission_ids: permissionIds }).then(unwrap<void>),
    listRoleUsers: (id, params) =>
      api.get(`${prefix}/roles/${id}/users`, { params }).then((r) => r.data as { data: RbacUser[]; meta: { page: number; limit: number; total: number; total_page: number } }),
    addUserToRole: (id, userId) =>
      api.post(`${prefix}/roles/${id}/users`, { user_id: userId }).then(unwrap<void>),
    removeUserFromRole: (id, userId) =>
      api.delete(`${prefix}/roles/${id}/users/${userId}`).then(unwrap<void>),
  };
}
