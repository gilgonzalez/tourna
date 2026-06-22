import Link from "next/link";
import { ArrowRight, CalendarRange, Layers3, Plus, RadioTower } from "lucide-react";

import AdminSectionHeader from "@/app/(admin)/admin/_components/AdminSectionHeader";
import { getTournamentStatusVariant } from "@/app/(admin)/admin/_components/admin-ui";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDate } from "@/lib/i18n/format";
import { getI18n } from "@/lib/i18n/server";
import { listAdminTournaments } from "@/modules/tournaments/server/tournament.queries";

export default async function AdminTournamentsPage() {
  const { locale, messages } = await getI18n();
  const tournaments = await listAdminTournaments();
  type AdminTournament = (typeof tournaments)[number];

  const publishedCount = tournaments.filter((t: AdminTournament) => t.publishedAt).length;
  const activeCount = tournaments.filter((t: AdminTournament) =>
    ["OPEN_REGISTRATION", "CLOSED_REGISTRATION", "IN_PLAY"].includes(t.status),
  ).length;

  return (
    <div className="space-y-6">
      <AdminSectionHeader
        eyebrow={messages.common.tournaments}
        title={messages.adminTournaments.title}
        description={messages.adminTournaments.subtitle}
        actionHref="/admin/torneos/nuevo"
        actionLabel={messages.adminTournaments.newButton}
        actionIcon={<Plus className="h-4 w-4" />}
      />

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="flex items-center gap-4 pt-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-[20px] bg-[var(--accent)]/15 text-[var(--accent-strong)]">
              <Layers3 className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm text-[var(--muted)]">{messages.common.tournaments}</div>
              <div className="text-2xl font-semibold tracking-tight">{tournaments.length}</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 pt-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-[20px] bg-emerald-500/12 text-emerald-500">
              <RadioTower className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm text-[var(--muted)]">{messages.tournamentStatus.OPEN_REGISTRATION}</div>
              <div className="text-2xl font-semibold tracking-tight">{activeCount}</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 pt-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-[20px] bg-sky-500/12 text-sky-500">
              <CalendarRange className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm text-[var(--muted)]">{messages.adminDashboard.stats.published}</div>
              <div className="text-2xl font-semibold tracking-tight">{publishedCount}</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
          <div>
            <CardTitle>{messages.adminTournaments.title}</CardTitle>
            <CardDescription>{messages.adminTournaments.subtitle}</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {tournaments.length > 0 ? (
            <>
              <div className="grid gap-3 lg:hidden">
                {tournaments.map((t: (typeof tournaments)[number]) => (
                  <Link
                    key={t.id}
                    href={`/admin/torneos/${t.id}`}
                    className="admin-soft-panel block p-4 transition hover:-translate-y-0.5 hover:border-[var(--accent-strong)]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="font-semibold tracking-tight">{t.name}</div>
                        <div className="mt-1 text-sm text-[var(--muted)]">/{t.club.slug}/torneo/{t.slug}</div>
                      </div>
                      <Badge variant={getTournamentStatusVariant(t.status)}>
                        {messages.tournamentStatus[t.status as keyof typeof messages.tournamentStatus]}
                      </Badge>
                    </div>
                    <div className="mt-4 flex items-center justify-between gap-3 text-sm text-[var(--muted)]">
                      <span>{formatDate(t.startDate, locale)}</span>
                      <ArrowRight className="h-4 w-4" />
                    </div>
                  </Link>
                ))}
              </div>

              <div className="hidden lg:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{messages.common.name}</TableHead>
                      <TableHead>{messages.common.status}</TableHead>
                      <TableHead>{messages.common.startDate}</TableHead>
                      <TableHead>URL</TableHead>
                      <TableHead className="text-right">{messages.common.data}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {tournaments.map((t: (typeof tournaments)[number]) => (
                      <TableRow key={t.id}>
                        <TableCell>
                          <div className="font-semibold tracking-tight">{t.name}</div>
                          <div className="mt-1 text-sm text-[var(--muted)]">/{t.club.slug}/torneo/{t.slug}</div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={getTournamentStatusVariant(t.status)}>
                            {messages.tournamentStatus[t.status as keyof typeof messages.tournamentStatus]}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-[var(--muted)]">{formatDate(t.startDate, locale)}</TableCell>
                        <TableCell className="text-[var(--muted)]">/{t.club.slug}/torneo/{t.slug}</TableCell>
                        <TableCell className="text-right">
                          <Link href={`/admin/torneos/${t.id}`}>
                            <Button variant="secondary" size="sm">
                              {messages.common.data}
                              <ArrowRight className="h-4 w-4" />
                            </Button>
                          </Link>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </>
          ) : (
            <div className="admin-empty-state p-5 text-sm">
              {messages.adminTournaments.empty}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
