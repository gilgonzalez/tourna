import { cn } from "@/lib/ui/cn";
import { fieldShellClassName } from "./styles";

type FieldProps = {
  label?: React.ReactNode;
  htmlFor?: string;
  description?: React.ReactNode;
  error?: React.ReactNode;
  required?: boolean;
  actions?: React.ReactNode;
  className?: string;
  contentClassName?: string;
  children: React.ReactNode;
};

export default function Field(props: FieldProps) {
  return (
    <div className={cn(fieldShellClassName, props.className)}>
      {props.label || props.actions ? (
        <div className="flex items-start justify-between gap-4">
          <div>
            {props.label ? (
              <label htmlFor={props.htmlFor} className="text-sm font-semibold tracking-tight">
                {props.label}
                {props.required ? <span className="ml-1 text-[var(--accent-strong)]">*</span> : null}
              </label>
            ) : null}
            {props.description ? (
              <p className="mt-1 text-sm text-[var(--muted)]">{props.description}</p>
            ) : null}
          </div>
          {props.actions ? <div className="shrink-0">{props.actions}</div> : null}
        </div>
      ) : null}

      <div className={cn("space-y-2", props.contentClassName)}>{props.children}</div>

      {props.error ? <p className="text-sm font-medium text-[var(--danger)]">{props.error}</p> : null}
    </div>
  );
}
