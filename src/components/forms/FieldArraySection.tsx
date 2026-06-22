import { cn } from "@/lib/ui/cn";
import { actionButtonClassName } from "./styles";

type FieldArraySectionProps = {
  title: React.ReactNode;
  description?: React.ReactNode;
  addLabel?: React.ReactNode;
  onAdd?: () => void;
  className?: string;
  children: React.ReactNode;
};

export default function FieldArraySection(props: FieldArraySectionProps) {
  return (
    <section className={cn("surface-card rounded-[28px] p-5", props.className)}>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold tracking-tight">{props.title}</h3>
          {props.description ? <p className="mt-1 text-sm text-[var(--muted)]">{props.description}</p> : null}
        </div>
        {props.onAdd && props.addLabel ? (
          <button type="button" onClick={props.onAdd} className={actionButtonClassName}>
            + {props.addLabel}
          </button>
        ) : null}
      </div>

      <div className="space-y-3">{props.children}</div>
    </section>
  );
}
