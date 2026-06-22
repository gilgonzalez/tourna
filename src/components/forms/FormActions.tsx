import { cn } from "@/lib/ui/cn";

type FormActionsProps = {
  className?: string;
  children: React.ReactNode;
};

export default function FormActions(props: FormActionsProps) {
  return (
    <div className={cn("flex flex-wrap items-center justify-end gap-3 pt-2", props.className)}>
      {props.children}
    </div>
  );
}
