import Link from "next/link";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";

type AdminSectionHeaderProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  actionLabel?: string;
  actionHref?: string;
  actionIcon?: ReactNode;
};

export default function AdminSectionHeader(props: AdminSectionHeaderProps) {
  return (
    <div className="admin-panel overflow-hidden">
      <div className="flex flex-col gap-5 p-5 md:flex-row md:items-end md:justify-between md:p-6">
        <div className="space-y-2">
          {props.eyebrow ? (
            <div className="text-xs font-semibold uppercase tracking-[0.28em] text-[var(--muted)]">
              {props.eyebrow}
            </div>
          ) : null}
          <div>
            <h1 className="text-3xl font-semibold tracking-tight md:text-[2.6rem]">{props.title}</h1>
            {props.description ? (
              <p className="mt-2 max-w-3xl text-sm leading-6 text-[var(--muted)] md:text-base">{props.description}</p>
            ) : null}
          </div>
        </div>

        {props.actionLabel && props.actionHref ? (
          <Link href={props.actionHref} className="w-full md:w-auto">
            <Button size="lg" className="w-full md:w-auto">
              {props.actionIcon}
              {props.actionLabel}
            </Button>
          </Link>
        ) : null}
      </div>
    </div>
  );
}
