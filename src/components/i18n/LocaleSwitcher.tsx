"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

import type { Locale } from "@/lib/i18n/config";
import { useI18n } from "./I18nProvider";

export default function LocaleSwitcher() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const { locale, messages } = useI18n();

  function onChange(nextLocale: Locale) {
    startTransition(async () => {
      const response = await fetch("/api/locale", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locale: nextLocale }),
      });

      if (!response.ok) return;

      router.refresh();
    });
  }

  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="text-zinc-600 dark:text-zinc-400">{messages.localeSwitcher.label}</span>
      <select
        value={locale}
        disabled={isPending}
        onChange={(event) => onChange(event.target.value as Locale)}
        className="rounded-lg border border-black/10 bg-white px-2 py-1 text-sm outline-none focus:ring-2 focus:ring-black/10 disabled:opacity-60 dark:border-white/10 dark:bg-zinc-950"
      >
        <option value="es">{messages.localeSwitcher.es}</option>
        <option value="en">{messages.localeSwitcher.en}</option>
      </select>
    </label>
  );
}
