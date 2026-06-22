import { cva, type VariantProps } from "class-variance-authority";
import type * as React from "react";

import { cn } from "@/lib/ui/cn";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] md:text-[11px]",
  {
    variants: {
      variant: {
        neutral: "border-[var(--line-strong)] bg-[var(--surface-strong)] text-[var(--muted)]",
        success: "border-emerald-500/30 bg-emerald-500/12 text-emerald-600 dark:text-emerald-300",
        warning: "border-amber-500/30 bg-amber-500/12 text-amber-700 dark:text-amber-300",
        danger: "border-rose-500/30 bg-rose-500/12 text-rose-700 dark:text-rose-300",
        accent: "border-lime-500/30 bg-lime-500/14 text-lime-700 dark:text-lime-300",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  },
);

type BadgeProps = React.HTMLAttributes<HTMLDivElement> & VariantProps<typeof badgeVariants>;

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { badgeVariants };
