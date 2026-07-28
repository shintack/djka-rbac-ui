'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import {
  Search, X, Loader2, Check, ChevronDown, ChevronRight,
  Users, Shield, UserCheck, UserX, Info,
} from 'lucide-react';
import { toast } from 'sonner';
import type { RbacApi } from "../api/rbac.js";
import type { RbacPermission, UserPermissionItem } from "../types.js";
import { Button } from '../ui/button.js';
import { Badge } from '../ui/badge.js';

const modalOverlay = 'fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4';

const inputCls = 'w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none';

export function UserPermissionOverridesView({
  rbacApi,
  title = 'User Permission Overrides',
  subtitle = 'Kelola permission khusus per pengguna (override)',
  className,
}: {
  rbacApi: RbacApi;
  title?: string;
  subtitle?: string;
  className?: string;
}) {
  // ── User search state ──
  const [users, setUsers] = useState<Array<{ id: number; nama: string; email: string; role_label?: string }>>([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [userSearch, setUserSearch] = useState('');
  const [userPage, setUserPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedUser, setSelectedUser] = useState<{ id: number; nama: string; email: string } | null>(null);

  // ── Permissions state ──
  const [items, setItems] = useState<UserPermissionItem[]>([]);
  const [permsLoading, setPermsLoading] = useState(false);
  const [searchPerm, setSearchPerm] = useState('');
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [saving, setSaving] = useState(false);

  const fetchUsers = useCallback(async () => {
    setUsersLoading(true);
    try {
      const params: Record<string, string | number> = { per_page: 100, page: userPage };
      if (userSearch) params.search = userSearch;
      const res = await rbacApi.listUsers(params);
      const paginated = res as unknown as { data: Array<{ id: number; nama: string; email: string; role?: { role: string } }>; meta?: { total_page: number } };
      setUsers(paginated.data?.map((u) => ({ id: u.id, nama: u.nama, email: u.email, role_label: u.role?.role })) ?? []);
      setTotalPages(paginated.meta?.total_page ?? 1);
    } catch {
      setUsers([]);
    } finally {
      setUsersLoading(false);
    }
  }, [userSearch, userPage]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const fetchPerms = useCallback(async (userId: number) => {
    setPermsLoading(true);
    try {
      const res = await rbacApi.listPermissions({ per_page: 500 });
      const perms = (res as any).data ?? [];
      const overrideRes = await rbacApi.listUserOverrides(userId);
      const overrideData = (overrideRes as any)?.data ?? [];
      const overrideMap = new Map<number, boolean>(
        overrideData.map((o: any) => [o.permissionId ?? o.permissionId, o.isGranted ?? o.isGranted]),
      );

      const merged: UserPermissionItem[] = perms.map((p: RbacPermission) => {
        const hasOverride = overrideMap.has(p.id);
        return {
          permissionId: p.id,
          name: p.name,
          label: p.label,
          group: p.group,
          isGranted: hasOverride ? overrideMap.get(p.id)! : false,
          source: hasOverride ? 'override' : 'role',
        };
      });
      setItems(merged);
    } catch {
      toast.error('Gagal memuat data permission');
    } finally {
      setPermsLoading(false);
    }
  }, []);

  const selectUser = (u: { id: number; nama: string; email: string }) => {
    setSelectedUser(u);
    fetchPerms(u.id);
  };

  const grouped = useMemo(() => {
    const g: Record<string, UserPermissionItem[]> = {};
    const filtered = searchPerm
      ? items.filter((p) =>
          p.name.toLowerCase().includes(searchPerm.toLowerCase()) ||
          p.label.toLowerCase().includes(searchPerm.toLowerCase()),
        )
      : items;
    filtered.forEach((p) => {
      const k = p.group || 'Lainnya';
      (g[k] ??= []).push(p);
    });
    return g;
  }, [items, searchPerm]);

  const grantCount = items.filter((p) => p.isGranted && p.source === 'override').length;
  const revokeCount = items.filter((p) => !p.isGranted && p.source === 'override').length;

  const togglePerm = (permId: number) => {
    setItems((prev) =>
      prev.map((p) => {
        if (p.permissionId !== permId) return p;
        return { ...p, isGranted: !p.isGranted, source: 'override' };
      }),
    );
  };

  const resetOverrides = () => {
    setItems((prev) => prev.map((p) => (p.source === 'override' ? { ...p, isGranted: false, source: 'role' } : p)));
  };

  const saveOverrides = async () => {
    if (!selectedUser) return;
    setSaving(true);
    try {
      const grantedIds = items.filter((p) => p.isGranted).map((p) => p.permissionId);
      await rbacApi.syncUserOverrides(selectedUser.id, grantedIds);
      toast.success('Override permission berhasil disimpan.');
      fetchPerms(selectedUser.id);
    } catch {
      toast.error('Gagal menyimpan override permission.');
    } finally {
      setSaving(false);
    }
  };

  const toggleGroup = (g: string) => setExpanded((p) => ({ ...p, [g]: p[g] === false }));

  const selectAllGroup = (g: string, perms: UserPermissionItem[]) => {
    const allGranted = perms.every((p) => p.isGranted);
    setItems((prev) =>
      prev.map((p) => (p.group === g || (!g && !p.group))
        ? { ...p, isGranted: !allGranted, source: 'override' }
        : p,
      ),
    );
  };

  // ── User list view ──
  if (!selectedUser) {
    return (
      <div className={`space-y-4 ${className ?? ''}`}>
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">{title}</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">{subtitle}</p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
          <div className="p-4 border-b border-gray-200 dark:border-gray-700">
            <div className="relative max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text" placeholder="Cari nama atau email..." value={userSearch}
                onChange={(e) => { setUserSearch(e.target.value); setUserPage(1); }}
                className={`${inputCls} pl-9`}
              />
            </div>
          </div>

          {usersLoading ? (
            <div className="flex items-center justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-blue-600" /></div>
          ) : users.length === 0 ? (
            <div className="p-12 text-center text-gray-400">
              <Users className="h-12 w-12 mx-auto mb-4" />
              <p>Tidak ada user ditemukan</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-200 dark:divide-gray-700">
              {users.map((u) => (
                <button
                  key={u.id} type="button" onClick={() => selectUser(u)}
                  className="w-full flex items-center justify-between px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors text-left"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center flex-shrink-0">
                      <span className="text-xs font-semibold text-gray-600 dark:text-gray-300">{u.nama?.charAt(0)?.toUpperCase() ?? '?'}</span>
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-gray-900 dark:text-white truncate">{u.nama}</p>
                      <p className="text-sm text-gray-500 truncate">{u.email}</p>
                    </div>
                  </div>
                  {u.role_label && (
                    <Badge variant="soft" color="neutral" className="flex-shrink-0">{u.role_label}</Badge>
                  )}
                </button>
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t text-sm text-gray-500">
              <span>Halaman {userPage} dari {totalPages}</span>
              <div className="flex gap-1">
                <Button variant="outline" size="icon-sm" onClick={() => setUserPage((p) => Math.max(1, p - 1))} disabled={userPage <= 1}>
                  <ChevronRight className="h-4 w-4 rotate-180" />
                </Button>
                <Button variant="outline" size="icon-sm" onClick={() => setUserPage((p) => p + 1)} disabled={userPage >= totalPages}>
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ── Permission override view ──
  return (
    <div className={`space-y-4 ${className ?? ''}`}>
      {/* Back + user info */}
      <div className="flex items-center gap-3">
        <Button variant="outline" size="icon-sm" onClick={() => setSelectedUser(null)} aria-label="Kembali">
          <ChevronRight className="h-4 w-4 rotate-180" />
        </Button>
        <div>
          <h1 className="text-lg font-semibold text-gray-900 dark:text-white">{selectedUser.nama}</h1>
          <p className="text-sm text-gray-500">{selectedUser.email}</p>
        </div>
        <div className="flex-1" />
        <div className="flex items-center gap-2">
          {(grantCount > 0 || revokeCount > 0) && (
            <Button variant="outline" size="sm" onClick={resetOverrides}>
              <X className="h-4 w-4" /> Reset Override
            </Button>
          )}
          <Button variant="default" size="sm" onClick={saveOverrides} disabled={saving}>
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            Simpan Override
          </Button>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-3 text-xs text-gray-500">
        <span className="flex items-center gap-1"><UserCheck className="h-3.5 w-3.5 text-emerald-500" /> Dari Role</span>
        <span className="flex items-center gap-1"><Check className="h-3.5 w-3.5 text-blue-500" /> Override Grant</span>
        <span className="flex items-center gap-1"><UserX className="h-3.5 w-3.5 text-red-400" /> Override Revoke</span>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        <input type="text" placeholder="Cari permission..." value={searchPerm}
          onChange={(e) => setSearchPerm(e.target.value)}
          className={`${inputCls} pl-9`} />
      </div>

      {/* Permission groups */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
        {permsLoading ? (
          <div className="flex items-center justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-blue-600" /></div>
        ) : (
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {Object.entries(grouped).map(([group, perms]) => {
              const isOpen = expanded[group] !== false;
              const allGranted = perms.every((p) => p.isGranted);
              const someOverride = perms.some((p) => p.source === 'override');
              return (
                <div key={group}>
                  <button
                    onClick={() => toggleGroup(group)}
                    className="w-full flex items-center justify-between px-6 py-3 bg-gray-50/50 dark:bg-gray-800/50 hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-colors text-left"
                  >
                    <span className="text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                      {group}
                      <span className="text-xs text-gray-400 font-normal ml-2">({perms.length})</span>
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={(e) => { e.stopPropagation(); selectAllGroup(group, perms); }}
                        className="text-xs text-blue-600 hover:text-blue-800 font-medium px-2 py-0.5 rounded hover:bg-blue-50 dark:hover:bg-blue-900/20"
                      >
                        {allGranted ? 'Hapus Semua' : 'Pilih Semua'}
                      </button>
                      {someOverride && <Info className="h-3.5 w-3.5 text-amber-500" />}
                      {isOpen ? <ChevronDown className="h-4 w-4 text-gray-400" /> : <ChevronRight className="h-4 w-4 text-gray-400" />}
                    </div>
                  </button>
                  {isOpen && (
                    <div className="divide-y divide-gray-100 dark:divide-gray-700/50">
                      {perms.map((p) => {
                        const fromRole = p.source === 'role';
                        const granted = p.isGranted;
                        return (
                          <label
                            key={p.permissionId}
                            className={`flex items-center gap-3 px-6 py-2.5 cursor-pointer hover:bg-gray-50 dark:hover:bg-white/5 transition-colors ${fromRole ? 'opacity-80' : ''}`}
                          >
                            <span
                              className={`w-4 h-4 rounded border flex items-center justify-center flex-shrink-0 ${
                                granted
                                  ? fromRole
                                    ? 'bg-emerald-500 border-emerald-500'
                                    : 'bg-blue-600 border-blue-600'
                                  : fromRole
                                    ? 'bg-gray-100 border-gray-300 dark:bg-gray-700 dark:border-gray-600'
                                    : 'border-red-400 bg-red-50 dark:bg-red-900/20'
                              }`}
                            >
                              {granted && <Check className="h-3 w-3 text-white" />}
                              {!granted && !fromRole && <X className="h-3 w-3 text-red-500" />}
                            </span>
                            <input
                              type="checkbox" checked={granted}
                              onChange={() => togglePerm(p.permissionId)}
                              className="sr-only"
                            />
                            <div className="min-w-0 flex-1">
                              <span className={`text-sm ${granted ? 'font-medium text-gray-900 dark:text-white' : 'text-gray-600 dark:text-gray-400'}`}>
                                {p.label}
                              </span>
                              <code className="text-xs text-gray-400 ml-2 font-mono">{p.name}</code>
                            </div>
                            {fromRole && granted && (
                              <Badge variant="soft" color="success" size="sm">Role</Badge>
                            )}
                          </label>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
            {Object.keys(grouped).length === 0 && (
              <div className="p-12 text-center text-gray-400">
                <Shield className="h-12 w-12 mx-auto mb-4" />
                <p>{searchPerm ? 'Tidak ditemukan' : 'Tidak ada permission'}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
