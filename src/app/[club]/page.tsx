import Link from "next/link";
import { notFound } from "next/navigation";

import { formatDateRange } from "@/lib/i18n/format";
import { getI18n } from "@/lib/i18n/server";
import {
  getPublicClubBySlug,
  listPublicTournaments,
} from "@/modules/tournaments/server/tournament.queries";

export default async function ClubPublicHomePage(props: { params: Promise<{ club: string }> }) {
  const { locale, messages } = await getI18n();
  const params = await props.params;
  const club = await getPublicClubBySlug(params.club);
  if (!club) notFound();

  const tournaments = await listPublicTournaments(club.slug);

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">{messages.clubHome.badge}</p>
          <h1 className="text-2xl font-semibold tracking-tight">{club.name}</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            {club.city ?? messages.common.noLocation} · {messages.clubHome.subtitle}
          </p>
        </div>
        <Link
          href="/"
          className="rounded-xl border border-black/10 px-3 py-2 text-sm font-medium hover:bg-black/5 dark:border-white/10 dark:hover:bg-white/5"
        >
          {messages.clubHome.allTournamentsCta}
        </Link>
      </div>

      {club.description ? (
        <p className="mt-4 max-w-3xl text-sm text-zinc-700 dark:text-zinc-300">{club.description}</p>
      ) : null}

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {tournaments.map((t: (typeof tournaments)[number]) => (
          <Link
            key={t.id}
            href={`/${club.slug}/torneo/${t.slug}`}
            className="rounded-2xl border border-black/10 bg-white p-4 hover:bg-black/5 dark:border-white/10 dark:bg-zinc-950 dark:hover:bg-white/5"
          >
            <div className="text-sm text-zinc-500 dark:text-zinc-400">
              {t.city ?? club.city ?? messages.common.unknownCity}
            </div>
            <div className="mt-1 text-lg font-semibold tracking-tight">{t.name}</div>
            <div className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              {formatDateRange(t.startDate, t.endDate, locale)}
            </div>
          </Link>
        ))}
        {tournaments.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-black/15 p-4 text-sm text-zinc-600 dark:border-white/15 dark:text-zinc-400 sm:col-span-2">
            {messages.clubHome.empty}
          </div>
        ) : null}
      </div>
    </div>
  );
}
