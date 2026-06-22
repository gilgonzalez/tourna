import Link from "next/link";
import { notFound } from "next/navigation";

import { formatDateRange } from "@/lib/i18n/format";
import { getI18n } from "@/lib/i18n/server";
import { getPublicTournamentByClubAndSlug } from "@/modules/tournaments/server/tournament.queries";

export default async function TournamentPublicPage(props: {
  params: Promise<{ club: string; slug: string }>;
}) {
  const { locale, messages } = await getI18n();
  const params = await props.params;
  const tournament = await getPublicTournamentByClubAndSlug(params.club, params.slug);
  if (!tournament) notFound();

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10">
      <Link
        href={`/${tournament.club.slug}`}
        className="text-sm text-zinc-600 hover:underline dark:text-zinc-400"
      >
        ← {messages.publicTournament.backToClub}
      </Link>

      <h1 className="mt-3 text-3xl font-semibold tracking-tight">{tournament.name}</h1>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
        {tournament.club.name} · {tournament.city ?? tournament.club.city ?? "—"} ·{" "}
        {formatDateRange(tournament.startDate, tournament.endDate, locale)}
      </p>

      {tournament.description ? (
        <p className="mt-6 max-w-3xl text-base text-zinc-800 dark:text-zinc-200">
          {tournament.description}
        </p>
      ) : null}

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-black/10 bg-white p-4 dark:border-white/10 dark:bg-zinc-950">
          <h2 className="text-sm font-semibold text-zinc-600 dark:text-zinc-400">
            {messages.common.categories}
          </h2>
          <ul className="mt-3 space-y-2">
            {tournament.categories.map((c: (typeof tournament.categories)[number]) => (
              <li key={c.id} className="flex items-center justify-between">
                <span className="font-medium">{c.name}</span>
                <span className="text-xs text-zinc-500 dark:text-zinc-400">
                  {messages.categoryFormat[c.format as keyof typeof messages.categoryFormat]}
                </span>
              </li>
            ))}
            {tournament.categories.length === 0 ? (
              <li className="text-sm text-zinc-600 dark:text-zinc-400">{messages.publicTournament.noCategories}</li>
            ) : null}
          </ul>
        </div>

        <div className="rounded-2xl border border-black/10 bg-white p-4 dark:border-white/10 dark:bg-zinc-950">
          <h2 className="text-sm font-semibold text-zinc-600 dark:text-zinc-400">{messages.common.rules}</h2>
          <ul className="mt-3 space-y-2">
            {tournament.rules.map((r: (typeof tournament.rules)[number]) => (
              <li key={r.id} className="text-sm">
                <span className="font-medium">{r.title}</span>
              </li>
            ))}
            {tournament.rules.length === 0 ? (
              <li className="text-sm text-zinc-600 dark:text-zinc-400">{messages.publicTournament.noRules}</li>
            ) : null}
          </ul>
        </div>
      </div>
    </div>
  );
}
