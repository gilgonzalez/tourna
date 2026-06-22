import Link from "next/link";
import { ArrowRight, CalendarDays, MapPin, Trophy } from "lucide-react";

import AdminSectionHeader from "@/app/(admin)/admin/_components/AdminSectionHeader";
import TournamentPosterEditorLoader from "@/app/(admin)/admin/torneos/[id]/TournamentPosterEditorLoader";
import { getTournamentStatusVariant } from "@/app/(admin)/admin/_components/admin-ui";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { prisma } from "@/lib/db/prisma";
import { formatDateRange } from "@/lib/i18n/format";
import { getI18n } from "@/lib/i18n/server";
import { requirePermission } from "@/modules/auth/server/rbac";

export default async function AdminTournamentDetailPage(props: { params: Promise<{ id: string }> }) {
  const { locale, messages } = await getI18n();
  const params = await props.params;
  const ctx = await requirePermission("tournament:manage");
  const tournament = await prisma.tournament.findFirst({
    where: { id: params.id, clubId: ctx.clubId, deletedAt: null },
    include: { categories: true, club: { select: { slug: true } } },
  });

  if (!tournament) {
    return (
      <div className="rounded-[26px] border border-dashed border-[var(--line-strong)] p-5 text-sm text-[var(--muted)]">
        {messages.adminTournamentDetail.notFound}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <AdminSectionHeader
        eyebrow={messages.common.tournaments}
        title={tournament.name}
        description={`${messages.adminTournamentDetail.publicUrl}: /${tournament.club.slug}/torneo/${tournament.slug}`}
      />

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.5fr)_minmax(320px,0.8fr)]">
        <Card className="sport-grid overflow-hidden">
          <CardHeader>
            <div className="flex flex-wrap items-center gap-3">
              <Badge variant={getTournamentStatusVariant(tournament.status)}>
                {messages.tournamentStatus[tournament.status as keyof typeof messages.tournamentStatus]}
              </Badge>
              <div className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">
                /{tournament.club.slug}/torneo/{tournament.slug}
              </div>
            </div>
            <CardTitle className="mt-4 text-3xl">{tournament.name}</CardTitle>
            <CardDescription className="text-base">
              {formatDateRange(tournament.startDate, tournament.endDate, locale)}
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-3">
            <div className="rounded-[24px] border border-[var(--line)] bg-[var(--surface-strong)] p-4">
              <div className="flex items-center gap-2 text-sm text-[var(--muted)]">
                <CalendarDays className="h-4 w-4" />
                {messages.common.startDate} / {messages.common.endDate}
              </div>
              <div className="mt-3 text-base font-semibold tracking-tight">
                {formatDateRange(tournament.startDate, tournament.endDate, locale)}
              </div>
            </div>
            <div className="rounded-[24px] border border-[var(--line)] bg-[var(--surface-strong)] p-4">
              <div className="flex items-center gap-2 text-sm text-[var(--muted)]">
                <MapPin className="h-4 w-4" />
                {messages.common.city}
              </div>
              <div className="mt-3 text-base font-semibold tracking-tight">
                {tournament.city ?? messages.common.unknownCity}
              </div>
            </div>
            <div className="rounded-[24px] border border-[var(--line)] bg-[var(--surface-strong)] p-4">
              <div className="flex items-center gap-2 text-sm text-[var(--muted)]">
                <Trophy className="h-4 w-4" />
                {messages.common.categories}
              </div>
              <div className="mt-3 text-base font-semibold tracking-tight">{tournament.categories.length}</div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{messages.common.data}</CardTitle>
            <CardDescription>{messages.adminTournamentDetail.publicUrl}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="rounded-[22px] border border-[var(--line)] bg-[var(--surface-strong)] p-4">
              <div className="text-sm text-[var(--muted)]">{messages.common.status}</div>
              <div className="mt-2">
                <Badge variant={getTournamentStatusVariant(tournament.status)}>
                  {messages.tournamentStatus[tournament.status as keyof typeof messages.tournamentStatus]}
                </Badge>
              </div>
            </div>
            <div className="rounded-[22px] border border-[var(--line)] bg-[var(--surface-strong)] p-4">
              <div className="text-sm text-[var(--muted)]">{messages.adminTournamentDetail.publicUrl}</div>
              <div className="mt-2 break-all text-sm font-medium">/{tournament.club.slug}/torneo/{tournament.slug}</div>
            </div>
            <Link href={`/${tournament.club.slug}/torneo/${tournament.slug}`}>
              <Button variant="secondary" className="w-full">
                {messages.adminTournamentDetail.publicUrl}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{messages.common.categories}</CardTitle>
          <CardDescription>{messages.common.data}</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-2">
          {tournament.categories.map((c: (typeof tournament.categories)[number]) => (
            <div key={c.id} className="rounded-[24px] border border-[var(--line)] bg-[var(--surface-strong)] p-4">
              <div className="font-semibold tracking-tight">{c.name}</div>
              <div className="mt-2 text-sm text-[var(--muted)]">
                {messages.categoryFormat[c.format as keyof typeof messages.categoryFormat]}
              </div>
            </div>
          ))}
          {tournament.categories.length === 0 ? (
            <div className="rounded-[24px] border border-dashed border-[var(--line-strong)] p-4 text-sm text-[var(--muted)] md:col-span-2">
              {messages.adminTournamentDetail.emptyCategories}
            </div>
          ) : null}
        </CardContent>
      </Card>

      <TournamentPosterEditorLoader
        title={messages.adminTournamentDetail.posterEditorTitle}
        description={messages.adminTournamentDetail.posterEditorDescription}
        loadingLabel={messages.adminTournamentDetail.posterEditorLoading}
        tournamentName={tournament.name}
        dateLabel={formatDateRange(tournament.startDate, tournament.endDate, locale)}
        cityLabel={tournament.city}
        posterUrl={tournament.posterUrl}
      />
    </div>
  );
}
