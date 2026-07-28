'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import {
  Plus, Search, Pencil, Trash2, Power, PowerOff, X,
  Loader2, Eye, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Users,
} from 'lucide-react';
import { toast } from 'sonner';
import { type RbacUser } from "../types.js";
import type { RbacApi } from "../api/rbac.js";
import { Button } from '../ui/button.js';
import { Badge } from '../ui/badge.js';
import { Input } from '../ui/input.js';
import { ContentCard } from '../shared/content-card.js';
import { ConfirmDialog } from '../shared/confirm-dialog.js';
import { ConfirmDeleteButton } from '../shared/confirm-delete-button.js';

const STATUS: Record<number, { label: string; variant: 'success' | 'warning' | 'danger' }> = {
  0: { label: 'Nonaktif', variant: 'danger' },
  1: { label: 'Pending', variant: 'warning' },
  2: { label: 'Aktif', variant: 'success' },
};

const PER_PAGE_OPTIONS = [10, 25, 50];
const modalOverlay = 'fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4';
const modalBox = 'bg-white dark:bg-gray-800 rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto';

export function UserManagementView({
  rbacApi,
  title = 'Manajemen User', subtitle = 'Kelola data pengguna dan akses sistem',
  className,
}: {
  rbacApi: RbacApi;
  title?: string; subtitle?: string; className?: string;
}) {
  const [users, setUsers] = useState<RbacUser[]>([]);
  const [roles, setRoles] = useState<{ id: number; role: string; kodeRole: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ current_page: 1, last_page: 1, per_page: 10, total: 0 });

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  const [formOpen, setFormOpen] = useState(false);
  const [detailUser, setDetailUser] = useState<RbacUser | null>(null);
  const [editUser, setEditUser] = useState<RbacUser | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [busy, setBusy] = useState<number | null>(null);

  const emptyForm = { nip: '', nama: '', email: '', password: '', id_role: '', telp: '', status: 2 };
  const [form, setForm] = useState(emptyForm);
  const set = (k: string, v: string | number) => setForm((p) => ({ ...p, [k]: v }));

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string | number> = { per_page: perPage, page };
      if (search) params.search = search;
      if (roleFilter) params.id_role = roleFilter;
      if (statusFilter) params.status = statusFilter;

      const [userRes, roleRes] = await Promise.all([
        rbacApi.listUsers(params),
        rbacApi.listRoles({ per_page: 100 }),
      ]);

      const userBody = userRes as unknown as { data: RbacUser[]; meta: { page: number; limit: number; total: number; total_page: number } };
      const roleBody = roleRes as unknown as { data: { id: number; role: string; kodeRole: string }[] };

      setUsers(userBody.data ?? []);
      setPagination({
        current_page: userBody.meta?.page ?? 1,
        last_page: userBody.meta?.total_page ?? 1,
        per_page: userBody.meta?.limit ?? perPage,
        total: userBody.meta?.total ?? 0,
      });
      setRoles(roleBody.data ?? []);
    } catch { toast.error('Gagal memuat data'); }
    finally { setLoading(false); }
  }, [page, perPage, search, roleFilter, statusFilter]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const openAdd = () => { setEditUser(null); setForm(emptyForm); setFormOpen(true); };
  const openEdit = (u: RbacUser) => {
    setEditUser(u);
    setForm({
      nip: u.nip || '', nama: u.nama, email: u.email, password: '',
      id_role: u.role?.id?.toString() || '', telp: '', status: u.status ?? 2,
    });
    setFormOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(-1);
    try {
      if (editUser) {
        await rbacApi.updateUser(editUser.id, { nama: form.nama, email: form.email, nip: form.nip, id_role: form.id_role, telp: form.telp, status: form.status });
        toast.success('User diperbarui.');
      } else {
        await rbacApi.createUser({ nama: form.nama, email: form.email, password: form.password, nip: form.nip, id_role: form.id_role, telp: form.telp, status: form.status });
        toast.success('User ditambahkan.');
      }
      setFormOpen(false); fetchData();
    } catch { toast.error('Gagal menyimpan user.'); }
    finally { setBusy(null); }
  };

  const handleDelete = async () => {
    if (deleteId === null) return; setBusy(deleteId);
    try { await rbacApi.deleteUser(deleteId); toast.success('User dihapus.'); setDeleteId(null); fetchData(); }
    catch { toast.error('Gagal menghapus user.'); setDeleteId(null); }
    finally { setBusy(null); }
  };

  const toggleStatus = async (u: RbacUser) => {
    setBusy(u.id);
    try { await rbacApi.updateUserStatus(u.id, u.status === 2 ? 0 : 2); fetchData(); }
    catch { toast.error('Gagal mengubah status.'); }
    finally { setBusy(null); }
  };

  const activeCount = users.filter((u) => u.status === 2).length;
  const hasFilters = search || roleFilter || statusFilter;
  const resetFilters = () => { setSearch(''); setRoleFilter(''); setStatusFilter(''); setPage(1); };

  return (
    <div className={`space-y-4 ${className ?? ''}`}>
      <ContentCard
        title={title} description={subtitle}
        actions={<Button onClick={openAdd} variant="default" size="sm"><Plus className="h-4 w-4" /> Tambah User</Button>}
      >
        {!loading && pagination.total > 0 && (
          <div className="flex flex-wrap gap-2 text-sm px-6 py-3 border-b border-gray-100 dark:border-gray-700">
            <Badge variant="soft" color="neutral">{pagination.total} total</Badge>
            <Badge variant="soft" color="success">{activeCount} aktif</Badge>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3 px-6 py-3 border-b border-gray-100 dark:border-gray-700">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input type="text" placeholder="Cari nama, email, NIP..." value={search}
              onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && setPage(1)}
              className="w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" />
          </div>
          <select value={roleFilter} onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-lg text-sm sm:w-48 outline-none focus:ring-2 focus:ring-blue-500">
            <option value="">Semua Role</option>
            {roles.map((r) => <option key={r.id} value={r.id}>{r.role}</option>)}
          </select>
          <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-lg text-sm sm:w-40 outline-none focus:ring-2 focus:ring-blue-500">
            <option value="">Semua Status</option>
            <option value="2">Aktif</option>
            <option value="1">Pending</option>
            <option value="0">Nonaktif</option>
          </select>
          {hasFilters && <button onClick={resetFilters} className="text-sm text-gray-500 hover:text-gray-700 whitespace-nowrap px-2">Reset</button>}
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-blue-600" /></div>
        ) : users.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-gray-400">
            <Users className="h-10 w-10 mb-2" />
            <p className="font-medium">Tidak ada data user</p>
            <p className="text-sm">{hasFilters ? 'Coba ubah filter' : 'Klik "Tambah User" untuk menambahkan'}</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-800">
                  <tr>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">User</th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Role</th>
                    <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3.5 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700/50">
                  {users.map((u) => {
                    const s = STATUS[u.status as keyof typeof STATUS] ?? STATUS[0];
                    return (
                      <tr key={u.id} className="hover:bg-gray-50/50 dark:hover:bg-white/5 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center flex-shrink-0">
                              <span className="text-sm font-semibold text-blue-600 dark:text-blue-300">{u.nama?.charAt(0)?.toUpperCase() ?? '?'}</span>
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{u.nama}</p>
                              <p className="text-xs text-gray-500 truncate">{u.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          {u.role ? (
                            <Badge variant="soft" color="primary">{u.role.role}</Badge>
                          ) : <span className="text-xs text-gray-400">-</span>}
                        </td>
                        <td className="px-6 py-4">
                          <Badge variant="soft" color={s.variant} dot>{s.label}</Badge>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-end gap-1">
                            <Button variant="ghost" size="icon-sm" onClick={() => setDetailUser(u)} aria-label="Detail">
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon-sm" onClick={() => openEdit(u)} aria-label="Edit">
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon-sm" onClick={() => toggleStatus(u)} disabled={busy === u.id} aria-label={u.status === 2 ? 'Nonaktifkan' : 'Aktifkan'}>
                              {busy === u.id ? <Loader2 className="h-4 w-4 animate-spin" /> : u.status === 2 ? <PowerOff className="h-4 w-4" /> : <Power className="h-4 w-4" />}
                            </Button>
                            <Button variant="ghost" size="icon-sm" onClick={() => setDeleteId(u.id)} aria-label="Hapus">
                              <Trash2 className="h-4 w-4 text-red-500" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {pagination.last_page > 1 && (
              <div className="border-t border-gray-200 dark:border-gray-700 px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-gray-500">
                <div className="flex items-center gap-3">
                  <span>Menampilkan {pagination.total > 0 ? `${(page - 1) * perPage + 1}–${Math.min(page * perPage, pagination.total)}` : 0} dari {pagination.total}</span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-gray-400">Per halaman:</span>
                    <select value={perPage} onChange={(e) => { setPerPage(Number(e.target.value)); setPage(1); }}
                      className="border border-gray-300 dark:border-gray-600 rounded-md text-sm px-2 py-1 bg-white dark:bg-gray-800 outline-none">
                      {PER_PAGE_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
                    </select>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <Button variant="outline" size="icon-sm" onClick={() => setPage(1)} disabled={page === 1}><ChevronsLeft className="h-4 w-4" /></Button>
                  <Button variant="outline" size="icon-sm" onClick={() => setPage(page - 1)} disabled={page === 1}><ChevronLeft className="h-4 w-4" /></Button>
                  {Array.from({ length: Math.min(pagination.last_page, 5) }, (_, i) => {
                    const start = Math.max(1, Math.min(page - 2, pagination.last_page - 4));
                    const p = start + i;
                    if (p > pagination.last_page) return null;
                    return (
                      <button key={p} onClick={() => setPage(p)}
                        className={`min-w-[40px] h-10 px-2 rounded-lg text-sm font-medium transition-colors ${p === page ? 'bg-blue-600 text-white' : 'border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'}`}>
                        {p}
                      </button>
                    );
                  })}
                  <Button variant="outline" size="icon-sm" onClick={() => setPage(page + 1)} disabled={page === pagination.last_page}><ChevronRight className="h-4 w-4" /></Button>
                  <Button variant="outline" size="icon-sm" onClick={() => setPage(pagination.last_page)} disabled={page === pagination.last_page}><ChevronsRight className="h-4 w-4" /></Button>
                </div>
              </div>
            )}
          </>
        )}
      </ContentCard>

      {/* Form Modal */}
      {formOpen && (
        <div className={modalOverlay} onClick={(e) => e.target === e.currentTarget && setFormOpen(false)}>
          <div className={modalBox}>
            <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">{editUser ? 'Edit User' : 'Tambah User'}</h2>
              <button onClick={() => setFormOpen(false)} className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"><X className="h-5 w-5 text-gray-500" /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nama <span className="text-red-500">*</span></label>
                <Input required value={form.nama} onChange={(e) => set('nama', e.target.value)} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email <span className="text-red-500">*</span></label>
                <Input type="email" required value={form.email} onChange={(e) => set('email', e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Role</label>
                  <select value={form.id_role} onChange={(e) => set('id_role', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500">
                    <option value="">Pilih</option>
                    {roles.map((r) => <option key={r.id} value={r.id}>{r.role}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Status</label>
                  <select value={form.status} onChange={(e) => set('status', Number(e.target.value))}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500">
                    <option value={2}>Aktif</option>
                    <option value={1}>Pending</option>
                    <option value={0}>Nonaktif</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-gray-200 dark:border-gray-700">
                <Button variant="outline" onClick={() => setFormOpen(false)}>Batal</Button>
                <Button type="submit" disabled={busy === -1}>
                  {busy === -1 && <Loader2 className="h-4 w-4 animate-spin" />} {editUser ? 'Update' : 'Simpan'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {detailUser && (
        <div className={modalOverlay} onClick={(e) => e.target === e.currentTarget && setDetailUser(null)}>
          <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-xl shadow-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Detail User</h2>
              <button onClick={() => setDetailUser(null)} className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"><X className="h-5 w-5 text-gray-500" /></button>
            </div>
            <div className="flex items-center gap-4 mb-4">
              <div className="w-14 h-14 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                <span className="text-xl font-bold text-blue-600 dark:text-blue-300">{detailUser.nama?.charAt(0)?.toUpperCase() ?? '?'}</span>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white">{detailUser.nama}</h3>
                <p className="text-sm text-gray-500">{detailUser.role?.role || 'Tanpa Role'}</p>
              </div>
            </div>
            <div className="space-y-2 text-sm border-t border-gray-200 dark:border-gray-700 pt-4">
              {[['Email', detailUser.email], ['NIP', detailUser.nip], ['Status', STATUS[detailUser.status as keyof typeof STATUS]?.label]]
                .filter(([, v]) => v).map(([k, v]) => (
                  <div key={k} className="flex justify-between py-1.5">
                    <span className="text-gray-500">{k}</span>
                    <span className="font-medium text-gray-900 dark:text-white">{v}</span>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={deleteId !== null}
        onClose={() => busy !== deleteId && setDeleteId(null)}
        title="Hapus User?" description="Tindakan ini tidak dapat dibatalkan."
        loading={busy === deleteId}
        confirmButton={<ConfirmDeleteButton onClick={handleDelete} loading={busy === deleteId} />}
      />
    </div>
  );
}
