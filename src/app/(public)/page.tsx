import Link from "next/link";

import { formatDateRange } from "@/lib/i18n/format";
import { getI18n } from "@/lib/i18n/server";
import { listPublicTournaments } from "@/modules/tournaments/server/tournament.queries";

export default async function PublicHomePage() {
  const { locale, messages } = await getI18n();
  const tournaments = await listPublicTournaments();

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{messages.publicHome.title}</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            {messages.publicHome.subtitle}
          </p>
        </div>
        <Link
          href="/admin"
          className="rounded-xl border border-black/10 px-3 py-2 text-sm font-medium hover:bg-black/5 dark:border-white/10 dark:hover:bg-white/5"
        >
          {messages.publicHome.adminCta}
        </Link>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {tournaments.map((t: (typeof tournaments)[number]) => (
          <Link
            key={t.id}
            href={`/${t.club.slug}/torneo/${t.slug}`}
            className="rounded-2xl border border-black/10 bg-white p-4 hover:bg-black/5 dark:border-white/10 dark:bg-zinc-950 dark:hover:bg-white/5"
          >
            <div className="text-sm text-zinc-500 dark:text-zinc-400">
              {t.club.name} · {t.city ?? t.club.city ?? "—"}
            </div>
            <div className="mt-1 text-lg font-semibold tracking-tight">{t.name}</div>
            <div className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              {formatDateRange(t.startDate, t.endDate, locale)}
            </div>
          </Link>
        ))}
        {tournaments.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-black/15 p-4 text-sm text-zinc-600 dark:border-white/15 dark:text-zinc-400 sm:col-span-2">
            {messages.publicHome.empty}
          </div>
        ) : null}
      </div>
    </div>
  );
}
