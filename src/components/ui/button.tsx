import { cva, type VariantProps } from "class-variance-authority";
import type * as React from "react";

import { cn } from "@/lib/ui/cn";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-2xl text-sm font-semibold transition-all outline-none focus-visible:ring-0 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-55",
  {
    variants: {
      variant: {
        default:
          "bg-[var(--accent)] text-[var(--accent-ink)] shadow-[0_10px_24px_rgba(199,255,63,0.22)] hover:-translate-y-0.5 hover:bg-[var(--accent-strong)]",
        secondary:
          "border border-[var(--line-strong)] bg-[var(--surface-strong)] text-[var(--foreground)] shadow-[var(--shadow-soft)] hover:-translate-y-0.5 hover:border-[var(--accent-strong)] hover:bg-[var(--accent)]/10",
        ghost: "text-[var(--muted)] hover:bg-[var(--surface-strong)] hover:text-[var(--foreground)]",
        outline:
          "border border-[var(--line-strong)] bg-transparent text-[var(--foreground)] hover:border-[var(--accent-strong)] hover:bg-[var(--surface-strong)]",
      },
      size: {
        sm: "h-9 px-3.5",
        default: "h-11 px-4.5",
        lg: "h-12 px-5.5 text-[15px]",
        icon: "h-10 w-10 rounded-2xl",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants>;

export function Button({ className, variant, size, ...props }: ButtonProps) {
  return <button className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}

export { buttonVariants };
