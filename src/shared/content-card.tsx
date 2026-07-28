import { cn } from "../utils/cn.js";
import type * as React from "react";

type ContentCardProps = {
  title?: string;
  description?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
};

export function ContentCard({ title, description, actions, children, className }: ContentCardProps) {
  const hasHeader = title || description || actions;
  return (
    <div className={cn("rounded-xl border bg-card overflow-hidden", className)}>
      {hasHeader && (
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b">
          <div className="flex flex-col gap-0.5">
            {title && <h2 className="text-lg font-bold text-foreground">{title}</h2>}
            {description && <p className="text-sm text-muted-foreground">{description}</p>}
          </div>
          {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
        </div>
      )}
      {children}
    </div>
  );
}
