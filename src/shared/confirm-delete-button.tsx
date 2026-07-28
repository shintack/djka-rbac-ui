"use client";

import { Trash2 } from "lucide-react";
import { Button } from "../ui/button.js";
import { cn } from "../utils/cn.js";

type ConfirmDeleteButtonProps = {
  onClick: () => void;
  loading?: boolean;
  label?: string;
  className?: string;
};

export function ConfirmDeleteButton({ onClick, loading = false, label = "Ya, Hapus", className }: ConfirmDeleteButtonProps) {
  return (
    <Button type="button" variant="destructive" onClick={onClick} disabled={loading} className={cn("gap-1.5", className)}>
      <Trash2 className="h-4 w-4" />
      {loading ? "Menghapus..." : label}
    </Button>
  );
}
