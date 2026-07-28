"use client";

import { X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Button } from "../ui/button.js";
import { cn } from "../utils/cn.js";

type ConfirmDialogProps = {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description: ReactNode;
  confirmButton: ReactNode;
  loading?: boolean;
  className?: string;
};

export function ConfirmDialog({ open, onClose, title, description, confirmButton, loading = false, className }: ConfirmDialogProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [open]);

  if (!mounted || !open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-black/70 backdrop-blur-sm pointer-events-auto p-4"
      onClick={(e) => { if (e.target === e.currentTarget && !loading) onClose(); }}
    >
      <div
        role="dialog"
        aria-modal="true"
        className={cn("bg-card w-full max-w-md rounded-2xl border bg-white dark:bg-gray-900 p-6 shadow-xl animate-in fade-in-0 zoom-in-95", className)}
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-bold text-foreground">{title}</h3>
          <Button type="button" variant="ghost" size="icon" className="-mr-2 h-8 w-8 text-muted-foreground hover:text-foreground" onClick={onClose} disabled={loading} aria-label="Tutup">
            <X className="h-4 w-4" />
          </Button>
        </div>
        <div className="mb-6 text-sm text-muted-foreground">{description}</div>
        <div className="flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={onClose} disabled={loading}>Batalkan</Button>
          {confirmButton}
        </div>
      </div>
    </div>,
    document.body,
  );
}
