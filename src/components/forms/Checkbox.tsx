import { cn } from "@/lib/ui/cn";

type CheckboxProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label: React.ReactNode;
  description?: React.ReactNode;
  invalid?: boolean;
};

export default function Checkbox({
  className,
  label,
  description,
  invalid,
  id,
  ...props
}: CheckboxProps) {
  return (
    <label
      htmlFor={id}
      className={cn(
        "flex cursor-pointer items-start gap-3 rounded-2xl border bg-[var(--surface-strong)] px-4 py-3 transition",
        "border-[var(--line-strong)] hover:border-[var(--accent-strong)]",
        invalid && "border-[var(--danger)]",
        className,
      )}
    >
      <input
        id={id}
        type="checkbox"
        className="mt-0.5 h-4 w-4 rounded border-[var(--line-strong)] text-[var(--accent-strong)] focus:ring-[var(--ring)]"
        {...props}
      />
      <span className="space-y-1">
        <span className="block text-sm font-medium">{label}</span>
        {description ? <span className="block text-sm text-[var(--muted)]">{description}</span> : null}
      </span>
    </label>
  );
}
