export interface RbacPermission {
  id: number;
  name: string;
  label: string;
  group: string | null;
  description: string | null;
}

export interface RbacRole {
  id: number;
  role: string;
  kodeRole: string;
  guardName: string;
  description: string | null;
  permissions: RbacPermission[];
  usersCount: number;
}

export interface RbacUser {
  id: number;
  nama: string;
  email: string;
  nip: string | null;
  foto?: string | null;
  status: number;
  role: { id: number; role: string; kode_role: string } | null;
}

export interface UserPermissionItem {
  permissionId: number;
  name: string;
  label: string;
  group: string | null;
  isGranted: boolean;
  source: "role" | "override";
}
