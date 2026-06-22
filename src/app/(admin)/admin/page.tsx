import Link from "next/link";
import { ArrowRight, CalendarDays, Plus, Trophy } from "lucide-react";

import AdminSectionHeader from "@/app/(admin)/admin/_components/AdminSectionHeader";
import { getTournamentStatusVariant } from "@/app/(admin)/admin/_components/admin-ui";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDateRange } from "@/lib/i18n/format";
import { getI18n } from "@/lib/i18n/server";
import { listAdminTournaments } from "@/modules/tournaments/server/tournament.queries";

export default async function AdminDashboardPage() {
  const { locale, messages } = await getI18n();
  const tournaments = await listAdminTournaments();
  type AdminTournament = (typeof tournaments)[number];

  const publishedCount = tournaments.filter((item: AdminTournament) => item.publishedAt).length;
  const draftCount = tournaments.filter((item: AdminTournament) => item.status === "DRAFT").length;
  const nextTournament = tournaments
    .filter((item: AdminTournament) => item.startDate >= new Date())
    .sort((a: AdminTournament, b: AdminTournament) => a.startDate.getTime() - b.startDate.getTime())[0];

  const stats = [
    {
      label: messages.adminDashboard.stats.total,
      value: tournaments.length,
      detail: messages.adminDashboard.stats.totalDetail,
      icon: Trophy,
    },
    {
      label: messages.adminDashboard.stats.published,
      value: publishedCount,
      detail: messages.adminDashboard.stats.publishedDetail,
      icon: CalendarDays,
    },
    {
      label: messages.adminDashboard.stats.draft,
      value: draftCount,
      detail: messages.adminDashboard.stats.draftDetail,
      icon: Plus,
    },
  ];

  return (
    <div className="space-y-6">
      <AdminSectionHeader
        eyebrow={messages.adminDashboard.eyebrow}
        title={messages.adminDashboard.title}
        description={messages.adminDashboard.subtitle}
        actionHref="/admin/torneos/nuevo"
        actionLabel={messages.adminDashboard.createTournament}
        actionIcon={<Plus className="h-4 w-4" />}
      />

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(320px,0.9fr)]">
        <Card className="admin-grid-bg overflow-hidden">
          <CardHeader className="relative border-b border-[var(--line)]">
            <div className="absolute right-6 top-6 h-24 w-24 rounded-full bg-[radial-gradient(circle,rgba(199,255,63,0.26),transparent_65%)] blur-2xl" />
            <Badge variant="accent" className="relative w-fit">
              {messages.adminDashboard.pulse}
            </Badge>
            <CardTitle className="relative mt-4 max-w-xl text-3xl leading-tight md:text-4xl">
              {messages.adminDashboard.heroTitle}
            </CardTitle>
            <CardDescription className="relative max-w-2xl text-base">
              {messages.adminDashboard.heroDescription}
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 pt-6 md:grid-cols-3">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div key={stat.label} className="admin-metric-card p-4">
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-sm text-[var(--muted)]">{stat.label}</span>
                    <div className="flex h-10 w-10 items-center justify-center rounded-[20px] bg-[var(--accent)]/16 text-[var(--accent-strong)]">
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>
                  <div className="mt-4 text-3xl font-semibold tracking-tight">{stat.value}</div>
                  <div className="mt-1 text-sm text-[var(--muted)]">{stat.detail}</div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{messages.adminDashboard.nextBlockTitle}</CardTitle>
            <CardDescription>{messages.adminDashboard.nextBlockDescription}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {nextTournament ? (
              <div className="admin-soft-panel p-5">
                <div className="flex items-center justify-between gap-3">
                  <Badge
                    variant={getTournamentStatusVariant(nextTournament.status)}
                  >
                    {messages.tournamentStatus[nextTournament.status as keyof typeof messages.tournamentStatus]}
                  </Badge>
                  <span className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">
                    {messages.adminDashboard.nextUp}
                  </span>
                </div>
                <div className="mt-4 text-xl font-semibold tracking-tight">{nextTournament.name}</div>
                <div className="mt-2 text-sm text-[var(--muted)]">
                  {formatDateRange(nextTournament.startDate, nextTournament.endDate, locale)}
                </div>
                <div className="mt-2 text-sm text-[var(--muted)]">
                  /{nextTournament.club.slug}/torneo/{nextTournament.slug}
                </div>
                <Link href={`/admin/torneos/${nextTournament.id}`} className="mt-5 inline-block">
                  <Button variant="secondary">
                    {messages.adminDashboard.openTournament}
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="admin-empty-state p-5 text-sm">
                {messages.adminDashboard.empty}
              </div>
            )}

            <div className="grid gap-3">
              <Link href="/admin/torneos" className="block">
                <div className="admin-soft-panel px-4 py-4 transition hover:-translate-y-0.5 hover:border-[var(--accent-strong)]">
                  <div className="text-sm font-semibold tracking-tight">{messages.adminDashboard.quickLinks.manage}</div>
                  <div className="mt-1 text-sm text-[var(--muted)]">{messages.adminDashboard.quickLinks.manageDetail}</div>
                </div>
              </Link>
              <Link href="/admin/torneos/nuevo" className="block">
                <div className="admin-soft-panel px-4 py-4 transition hover:-translate-y-0.5 hover:border-[var(--accent-strong)]">
                  <div className="text-sm font-semibold tracking-tight">{messages.adminDashboard.quickLinks.create}</div>
                  <div className="mt-1 text-sm text-[var(--muted)]">{messages.adminDashboard.quickLinks.createDetail}</div>
                </div>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
          <div>
            <CardTitle>{messages.adminDashboard.latestTournaments}</CardTitle>
            <CardDescription>{messages.adminDashboard.latestTournamentsDescription}</CardDescription>
          </div>
          <Link href="/admin/torneos">
            <Button variant="secondary">{messages.adminDashboard.viewAll}</Button>
          </Link>
        </CardHeader>
        <CardContent className="grid gap-4 lg:grid-cols-3">
          {tournaments.slice(0, 6).map((t: (typeof tournaments)[number]) => (
            <Link
              key={t.id}
              href={`/admin/torneos/${t.id}`}
              className="admin-soft-panel p-5 transition hover:-translate-y-0.5 hover:border-[var(--accent-strong)]"
            >
              <Badge variant={getTournamentStatusVariant(t.status)} className="w-fit">
                {messages.tournamentStatus[t.status as keyof typeof messages.tournamentStatus]}
              </Badge>
              <div className="mt-4 text-lg font-semibold tracking-tight">{t.name}</div>
              <div className="mt-2 text-sm text-[var(--muted)]">
                {formatDateRange(t.startDate, t.endDate, locale)}
              </div>
              <div className="mt-4 flex items-center justify-between gap-3 text-sm text-[var(--muted)]">
                <span>/{t.club.slug}/torneo/{t.slug}</span>
                <ArrowRight className="h-4 w-4" />
              </div>
            </Link>
          ))}
          {tournaments.length === 0 ? (
            <div className="admin-empty-state p-5 text-sm lg:col-span-3">
              {messages.adminDashboard.empty}
            </div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
