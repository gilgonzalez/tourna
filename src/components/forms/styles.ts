import { cn } from "@/lib/ui/cn";

export const fieldShellClassName =
  "space-y-2 rounded-[24px] border border-[var(--line)] bg-[var(--surface)]/80 p-4 shadow-[var(--shadow-sport)]";

export function getControlClassName(invalid?: boolean, className?: string) {
  return cn(
    "w-full rounded-2xl border bg-[var(--surface-strong)] px-4 py-3 text-sm text-[var(--foreground)] outline-none transition",
    "border-[var(--line-strong)] placeholder:text-[var(--muted)]",
    "focus:border-[var(--accent-strong)] focus:ring-4 focus:ring-[var(--ring)]",
    "disabled:cursor-not-allowed disabled:opacity-60",
    invalid && "border-[var(--danger)] focus:ring-red-200 dark:focus:ring-red-500/20",
    className,
  );
}

export const actionButtonClassName =
  "inline-flex items-center justify-center rounded-full border border-[var(--line-strong)] bg-[var(--surface-strong)] px-4 py-2 text-sm font-medium transition hover:border-[var(--accent-strong)] hover:bg-[var(--accent)]/20";

export const solidActionButtonClassName =
  "inline-flex items-center justify-center rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-[var(--accent-ink)] transition hover:bg-[var(--accent-strong)] disabled:opacity-60";
