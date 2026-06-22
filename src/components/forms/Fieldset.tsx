import { cn } from "@/lib/ui/cn";

type FieldsetProps = {
  legend: React.ReactNode;
  description?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
};

export default function Fieldset(props: FieldsetProps) {
  return (
    <fieldset
      className={cn(
        "surface-card sport-grid rounded-[28px] border border-[var(--line)] p-5",
        props.className,
      )}
    >
      <legend className="px-2 text-sm font-semibold uppercase tracking-[0.24em] text-[var(--muted)]">
        {props.legend}
      </legend>
      {props.description ? <p className="mb-4 text-sm text-[var(--muted)]">{props.description}</p> : null}
      <div className="space-y-4">{props.children}</div>
    </fieldset>
  );
}
