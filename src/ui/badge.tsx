import { Slot } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";
import { cn } from "../utils/cn.js";

export type BadgeColor = "neutral" | "primary" | "info" | "success" | "warning" | "orange" | "danger" | "purple";
export type BadgeVariant = "soft" | "solid" | "outline";

const COLOR_CLASSES: Record<BadgeVariant, Record<BadgeColor, string>> = {
  soft: {
    neutral: "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300",
    primary: "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400",
    info: "bg-cyan-50 text-cyan-700 dark:bg-cyan-500/10 dark:text-cyan-400",
    success: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400",
    warning: "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
    orange: "bg-orange-50 text-orange-700 dark:bg-orange-500/10 dark:text-orange-400",
    danger: "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400",
    purple: "bg-purple-50 text-purple-700 dark:bg-purple-500/10 dark:text-purple-400",
  },
  solid: {
    neutral: "bg-gray-600 text-white",
    primary: "bg-[#0c2340] text-white",
    info: "bg-cyan-600 text-white",
    success: "bg-emerald-600 text-white",
    warning: "bg-amber-500 text-white",
    orange: "bg-orange-600 text-white",
    danger: "bg-red-600 text-white",
    purple: "bg-purple-600 text-white",
  },
  outline: {
    neutral: "border border-gray-200 text-gray-600 dark:border-gray-700 dark:text-gray-300",
    primary: "border border-[#0c2340]/40 text-[#0c2340] dark:border-[#0c2340]/60 dark:text-blue-300",
    info: "border border-cyan-600/40 text-cyan-700 dark:text-cyan-300",
    success: "border border-emerald-600/40 text-emerald-700 dark:text-emerald-300",
    warning: "border border-amber-500/40 text-amber-700 dark:text-amber-300",
    orange: "border border-orange-600/40 text-orange-700 dark:text-orange-300",
    danger: "border border-red-600/40 text-red-700 dark:text-red-300",
    purple: "border border-purple-600/40 text-purple-700 dark:text-purple-300",
  },
};

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 font-medium whitespace-nowrap transition-colors",
  {
    variants: {
      size: { sm: "px-2 py-0.5 text-[11px]", md: "px-2.5 py-1 text-xs" },
      radius: { md: "rounded-md", full: "rounded-full" },
    },
    defaultVariants: { size: "md", radius: "full" },
  },
);

type BadgeProps = React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & {
    variant?: BadgeVariant;
    color?: BadgeColor;
    dot?: boolean;
    asChild?: boolean;
  };

function Badge({ className, variant = "soft", color = "neutral", size, radius, dot = false, asChild = false, children, ...props }: BadgeProps) {
  const Comp = asChild ? Slot.Root : "span";
  return (
    <Comp data-slot="badge" className={cn(badgeVariants({ size, radius }), COLOR_CLASSES[variant][color], className)} {...props}>
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" aria-hidden="true" />}
      {children}
    </Comp>
  );
}

export { Badge, badgeVariants };
