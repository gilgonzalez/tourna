import { cn } from "@/lib/ui/cn";

export type RadioOption = {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
};

type RadioGroupProps = {
  name: string;
  value?: string;
  onChange?: (value: string) => void;
  options: RadioOption[];
  invalid?: boolean;
  className?: string;
};

export default function RadioGroup({ name, value, onChange, options, invalid, className }: RadioGroupProps) {
  return (
    <div className={cn("grid gap-3 sm:grid-cols-2", className)}>
      {options.map((option) => {
        const checked = option.value === value;

        return (
          <label
            key={option.value}
            className={cn(
              "relative flex cursor-pointer items-start gap-3 rounded-[22px] border px-4 py-4 transition",
              "bg-[var(--surface-strong)] border-[var(--line-strong)] hover:border-[var(--accent-strong)]",
              checked && "border-[var(--accent-strong)] bg-[var(--accent)]/15",
              invalid && "border-[var(--danger)]",
              option.disabled && "cursor-not-allowed opacity-50",
            )}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={checked}
              disabled={option.disabled}
              onChange={() => onChange?.(option.value)}
              className="mt-1 h-4 w-4 border-[var(--line-strong)] text-[var(--accent-strong)] focus:ring-[var(--ring)]"
            />
            <span className="space-y-1">
              <span className="block text-sm font-semibold tracking-tight">{option.label}</span>
              {option.description ? <span className="block text-sm text-[var(--muted)]">{option.description}</span> : null}
            </span>
          </label>
        );
      })}
    </div>
  );
}
