'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import {
  Search, Plus, Pencil, Trash2, X, Loader2, Check, Shield,
  Eye, EyeOff, ChevronDown, ChevronRight,
} from 'lucide-react';
import { toast } from 'sonner';
import { type RbacPermission } from "../types.js";
import type { RbacApi } from "../api/rbac.js";
import { Button } from '../ui/button.js';
import { Input } from '../ui/input.js';
import { Badge } from '../ui/badge.js';
import { ContentCard } from '../shared/content-card.js';
import { ConfirmDialog } from '../shared/confirm-dialog.js';
import { ConfirmDeleteButton } from '../shared/confirm-delete-button.js';

const modalOverlay = 'fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4';
const modalBox = 'bg-white dark:bg-gray-800 rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto';

export function PermissionManagementView({
  rbacApi,
  title = 'Manajemen Permission',
  subtitle = 'Kelola daftar permission dan hak akses sistem',
  className,
}: {
  rbacApi: RbacApi;
  title?: string;
  subtitle?: string;
  className?: string;
}) {
  const [permissions, setPermissions] = useState<RbacPermission[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const [formOpen, setFormOpen] = useState(false);
  const [editPerm, setEditPerm] = useState<RbacPermission | null>(null);
  const [form, setForm] = useState({ name: '', label: '', group: '', description: '' });
  const [saving, setSaving] = useState(false);

  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await rbacApi.listPermissions({ per_page: 500 });
      setPermissions((res as any).data ?? []);
    } catch {
      toast.error('Gagal memuat data permission');
    } finally {
      setLoading(false);
    }
  }, [rbacApi]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const grouped = useMemo(() => {
    const g: Record<string, RbacPermission[]> = {};
    const filtered = search
      ? permissions.filter((p) =>
          p.name.toLowerCase().includes(search.toLowerCase()) ||
          p.label.toLowerCase().includes(search.toLowerCase()) ||
          (p.group ?? '').toLowerCase().includes(search.toLowerCase()),
        )
      : permissions;
    filtered.forEach((p) => {
      const k = p.group || 'Lainnya';
      (g[k] ??= []).push(p);
    });
    return g;
  }, [permissions, search]);

  const openAdd = () => {
    setEditPerm(null);
    setForm({ name: '', label: '', group: '', description: '' });
    setFormOpen(true);
  };

  const openEdit = (p: RbacPermission) => {
    setEditPerm(p);
    setForm({ name: p.name, label: p.label, group: p.group ?? '', description: p.description ?? '' });
    setFormOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editPerm) {
        await rbacApi.updatePermission(editPerm.id, { label: form.label, group: form.group, description: form.description });
        toast.success('Permission diperbarui.');
      } else {
        await rbacApi.createPermission(form);
        toast.success('Permission ditambahkan.');
      }
      setFormOpen(false);
      fetchData();
    } catch {
      toast.error('Gagal menyimpan permission.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (deleteId === null) return;
    setDeleting(true);
    try {
      await rbacApi.deletePermission(deleteId);
      toast.success('Permission dihapus.');
      setDeleteId(null);
      fetchData();
    } catch {
      toast.error('Gagal menghapus permission.');
    } finally {
      setDeleting(false);
    }
  };

  const toggleGroup = (g: string) => setExpanded((p) => ({ ...p, [g]: p[g] === false }));

  const total = permissions.length;
  const groups = Object.keys(grouped).length;

  return (
    <div className={`space-y-4 ${className ?? ''}`}>
      <ContentCard
        title={title}
        description={subtitle}
        actions={
          <Button onClick={openAdd} variant="default" size="sm">
            <Plus className="h-4 w-4" /> Tambah Permission
          </Button>
        }
      >
        {/* Stats */}
        {!loading && total > 0 && (
          <div className="flex flex-wrap gap-2 text-sm px-6 py-3 border-b border-gray-100 dark:border-gray-700">
            <Badge variant="soft" color="primary">{total} permission</Badge>
            <Badge variant="soft" color="neutral">{groups} grup</Badge>
          </div>
        )}

        {/* Search */}
        <div className="px-6 py-3 border-b border-gray-100 dark:border-gray-700">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text" placeholder="Cari permission..." value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16 text-gray-400">
            <Loader2 className="h-6 w-6 animate-spin mr-2" /> Memuat data...
          </div>
        ) : total === 0 ? (
          <div className="p-12 text-center">
            <Shield className="h-12 w-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <p className="text-gray-500 dark:text-gray-400">Belum ada permission</p>
            <Button onClick={openAdd} variant="outline" size="sm" className="mt-3">
              <Plus className="h-4 w-4" /> Tambah Permission Pertama
            </Button>
          </div>
        ) : (
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {Object.entries(grouped).map(([group, perms]) => {
              const isOpen = expanded[group] !== false;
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
                    {isOpen ? <ChevronDown className="h-4 w-4 text-gray-400" /> : <ChevronRight className="h-4 w-4 text-gray-400" />}
                  </button>
                  {isOpen && (
                    <div className="divide-y divide-gray-100 dark:divide-gray-700/50">
                      {perms.map((p) => (
                        <div key={p.id} className="flex items-center justify-between px-6 py-2.5 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                          <div className="min-w-0 flex-1 flex items-center gap-3">
                            <code className="text-xs font-mono text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-1.5 py-0.5 rounded min-w-[200px]">{p.name}</code>
                            <span className="text-sm text-gray-900 dark:text-white">{p.label}</span>
                          </div>
                          <div className="flex items-center gap-1 flex-shrink-0">
                            <Button variant="ghost" size="icon-sm" onClick={() => openEdit(p)} aria-label={`Edit ${p.name}`}>
                              <Pencil className="h-3.5 w-3.5" />
                            </Button>
                            <Button variant="ghost" size="icon-sm" onClick={() => setDeleteId(p.id)} aria-label={`Hapus ${p.name}`}>
                              <Trash2 className="h-3.5 w-3.5 text-red-500" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </ContentCard>

      {/* Form Modal */}
      {formOpen && (
        <div className={modalOverlay} onClick={(e) => e.target === e.currentTarget && setFormOpen(false)}>
          <div className={modalBox}>
            <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4 flex items-center justify-between z-10">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                {editPerm ? 'Edit Permission' : 'Tambah Permission'}
              </h2>
              <button onClick={() => setFormOpen(false)} className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">
                <X className="h-5 w-5 text-gray-500" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Nama Permission <span className="text-red-500">*</span>
                </label>
                <input
                  type="text" required value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  disabled={!!editPerm}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none disabled:opacity-50 font-mono text-xs"
                  placeholder="contoh: master-data.lembaga.read"
                />
                {!editPerm && <p className="text-xs text-gray-400 mt-1">Gunakan format: <code>domain.resource.action</code></p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Label <span className="text-red-500">*</span>
                </label>
                <Input required value={form.label} onChange={(e) => setForm((p) => ({ ...p, label: e.target.value }))} placeholder="contoh: Lihat Data Lembaga" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Grup <span className="text-red-500">*</span>
                </label>
                <Input required value={form.group} onChange={(e) => setForm((p) => ({ ...p, group: e.target.value }))} placeholder="contoh: master-data" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Deskripsi</label>
                <textarea
                  value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  rows={2} placeholder="Deskripsi permission..."
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-gray-200 dark:border-gray-700">
                <Button variant="outline" onClick={() => setFormOpen(false)}>Batal</Button>
                <Button type="submit" disabled={saving}>
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  {editPerm ? 'Update' : 'Simpan'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={deleteId !== null}
        onClose={() => !deleting && setDeleteId(null)}
        title="Hapus Permission?"
        description="Permission akan dihapus permanen dari semua role yang menggunakannya."
        loading={deleting}
        confirmButton={<ConfirmDeleteButton onClick={handleDelete} loading={deleting} />}
      />
    </div>
  );
}
