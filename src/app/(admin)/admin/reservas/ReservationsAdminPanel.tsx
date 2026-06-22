"use client";

import { type SlotInfo } from "react-big-calendar";
import { CalendarRange, ChevronLeft, ChevronRight, ShieldAlert, Sparkles, Users } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useRef, useState } from "react";

import AdminScheduler, { type AdminSchedulerEvent, type AdminSchedulerResource } from "@/components/calendar/AdminScheduler";
import { Form, FormDateTimeField, FormSelectField, FormTextField, FormTextareaField, useZodForm } from "@/components/forms";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDateTimeValue } from "@/lib/calendar/shared";
import { getIntlLocale, type Locale } from "@/lib/i18n/config";
import type { AppMessages } from "@/lib/i18n/messages";
import { cancelReservation, createReservation } from "@/modules/facilities/server/facility.actions";
import { createReservationSchema, type CreateReservationInput } from "@/modules/facilities/server/facility.schemas";

type ReservationsAdminPanelProps = {
  locale: Locale;
  messages: AppMessages;
  agenda: {
    week: {
      start: Date;
      end: Date;
      previousStart: Date;
      nextStart: Date;
      days: Array<{
        key: string;
        date: Date;
      }>;
    };
    summary: {
      totalEvents: number;
      reservationEvents: number;
      classEvents: number;
      matchEvents: number;
      busyCourts: number;
      pendingSchedules: number;
    };
    pendingSchedules: Array<{
      id: string;
      classGroupName: string;
      teacherName: string | null;
      weekday: keyof AppMessages["weekday"];
      startMinute: number;
      endMinute: number;
      startsOn: Date | null;
      endsOn: Date | null;
      notes: string | null;
    }>;
    courts: Array<{
      id: string;
      name: string;
      surface: keyof AppMessages["courtSurface"];
      isIndoor: boolean;
      isActive: boolean;
      days: Array<{
        key: string;
        date: Date;
        events: Array<{
          id: string;
          source: "reservation" | "class" | "match";
          title: string;
          subtitle: string | null;
          startsAt: Date;
          endsAt: Date;
          reservationType?: keyof AppMessages["reservationType"];
          reservationStatus?: keyof AppMessages["reservationStatus"];
        }>;
      }>;
    }>;
  };
  reservations: Array<{
    id: string;
    title: string;
    type: keyof AppMessages["reservationType"];
    status: keyof AppMessages["reservationStatus"];
    startsAt: Date;
    endsAt: Date;
    customerName: string | null;
    priceCents: number | null;
    currency: string;
    court: { id: string; name: string };
    classGroup: { id: string; name: string } | null;
  }>;
  courts: Array<{ id: string; name: string }>;
  classGroups: Array<{ id: string; name: string }>;
};

function toDateParam(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDateTime(date: Date, locale: Locale) {
  return date.toLocaleString(getIntlLocale(locale), {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatWeekRange(start: Date, end: Date, locale: Locale) {
  return `${start.toLocaleDateString(getIntlLocale(locale), {
    day: "2-digit",
    month: "short",
  })} - ${end.toLocaleDateString(getIntlLocale(locale), {
    day: "2-digit",
    month: "short",
  })}`;
}

function minutesToLabel(minute: number) {
  const hours = Math.floor(minute / 60);
  const minutes = minute % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

function getAgendaEventLabel(
  event: ReservationsAdminPanelProps["agenda"]["courts"][number]["days"][number]["events"][number],
  messages: AppMessages,
) {
  if (event.source === "class") {
    return messages.reservationType.CLASS;
  }

  if (event.source === "match") {
    return messages.common.tournaments;
  }

  return event.reservationType ? messages.reservationType[event.reservationType] : messages.common.reservations;
}

export default function ReservationsAdminPanel({
  locale,
  messages,
  agenda,
  reservations,
  courts,
  classGroups,
}: ReservationsAdminPanelProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [busyReservationId, setBusyReservationId] = useState<string | null>(null);
  const createCardRef = useRef<HTMLDivElement | null>(null);

  const copy = {
    customerLabel: locale === "es" ? "Cliente" : "Customer",
    noCustomer: locale === "es" ? "Sin cliente asociado" : "No linked customer",
    noAmount: locale === "es" ? "Sin cuantía" : "No amount",
    cancel: locale === "es" ? "Cancelar" : "Cancel",
    noLinkedGroup: locale === "es" ? "Sin grupo vinculado" : "No linked group",
    reservationNotes: locale === "es" ? "Notas operativas de la reserva." : "Operational notes for the reservation.",
    outdoor: locale === "es" ? "Exterior" : "Outdoor",
    inactive: locale === "es" ? "Inactiva" : "Inactive",
    thisWeek: locale === "es" ? "Esta semana" : "This week",
    slotHint:
      locale === "es"
        ? "Selecciona un hueco libre en el calendario para precargar pista, inicio y fin."
        : "Select a free slot in the calendar to preload court, start, and end.",
    createFromCalendar:
      locale === "es" ? "Crear desde calendario" : "Create from calendar",
  };

  const schedulerResources = useMemo<AdminSchedulerResource[]>(
    () =>
      agenda.courts.map((court) => ({
        id: court.id,
        title: court.name,
        subtitle: `${messages.courtSurface[court.surface]} · ${court.isIndoor ? messages.common.indoor : copy.outdoor}`,
        isActive: court.isActive,
      })),
    [agenda.courts, copy.outdoor, messages.common.indoor, messages.courtSurface],
  );

  const schedulerEvents = useMemo<AdminSchedulerEvent[]>(
    () =>
      agenda.courts.flatMap((court) =>
        court.days.flatMap((day) =>
          day.events.map((event) => ({
            id: `${court.id}-${event.id}`,
            resourceId: court.id,
            title: event.title,
            subtitle: event.subtitle,
            start: event.startsAt,
            end: event.endsAt,
            source: event.source,
            label: getAgendaEventLabel(event, messages),
          })),
        ),
      ),
    [agenda.courts, messages],
  );

  const form = useZodForm<CreateReservationInput>(createReservationSchema, {
    defaultValues: {
      title: "",
      courtId: courts[0]?.id ?? "",
      classGroupId: undefined,
      type: "PLAY",
      startsAt: "",
      endsAt: "",
      customerName: "",
      customerEmail: "",
      customerPhone: "",
      priceCents: undefined,
      currency: "EUR",
      notes: "",
    },
  });

  function navigateToWeek(date: Date) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("week", toDateParam(date));
    router.push(`${pathname}?${params.toString()}`);
  }

  function handleCalendarSlotSelect(slotInfo: SlotInfo) {
    if (typeof slotInfo.resourceId === "string") {
      form.setValue("courtId", slotInfo.resourceId, { shouldDirty: true, shouldTouch: true, shouldValidate: true });
    }

    form.setValue("startsAt", formatDateTimeValue(slotInfo.start), {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: true,
    });
    form.setValue("endsAt", formatDateTimeValue(slotInfo.end), {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: true,
    });

    createCardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function onSubmit(values: CreateReservationInput) {
    try {
      setSubmitError(null);
      await createReservation(values);
      form.reset({
        title: "",
        courtId: courts[0]?.id ?? "",
        classGroupId: undefined,
        type: "PLAY",
        startsAt: "",
        endsAt: "",
        customerName: "",
        customerEmail: "",
        customerPhone: "",
        priceCents: undefined,
        currency: "EUR",
        notes: "",
      });
      router.refresh();
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : messages.adminReservations.createError);
    }
  }

  async function onCancelReservation(reservationId: string) {
    try {
      setBusyReservationId(reservationId);
      await cancelReservation(reservationId);
      router.refresh();
    } finally {
      setBusyReservationId(null);
    }
  }

  return (
    <div className="grid gap-6 2xl:grid-cols-[minmax(0,1.2fr)_460px]">
      <div className="space-y-6">
        <Card className="admin-grid-bg overflow-hidden border-[var(--line-strong)] bg-[radial-gradient(circle_at_top_left,rgba(199,255,63,0.16),transparent_42%),linear-gradient(180deg,rgba(255,255,255,0.02),transparent)]">
          <CardHeader className="gap-4 border-b border-[var(--line)]/80">
            <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
              <div className="max-w-2xl">
                <div className="mb-3 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--accent-strong)]">
                  <CalendarRange className="h-4 w-4" />
                  {messages.adminReservations.agendaTitle}
                </div>
                <CardTitle className="text-2xl">{formatWeekRange(agenda.week.start, agenda.week.days.at(-1)?.date ?? agenda.week.end, locale)}</CardTitle>
                <CardDescription className="mt-2 max-w-2xl text-sm leading-6">
                  {messages.adminReservations.agendaDescription}
                </CardDescription>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => navigateToWeek(agenda.week.previousStart)}>
                  <ChevronLeft className="h-4 w-4" />
                  {messages.adminReservations.previousWeek}
                </Button>
                <Button variant="ghost" size="sm" onClick={() => navigateToWeek(new Date())}>
                  {messages.adminReservations.currentWeek}
                </Button>
                <Button variant="outline" size="sm" onClick={() => navigateToWeek(agenda.week.nextStart)}>
                  {messages.adminReservations.nextWeek}
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-5 pt-6">
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
              <div className="admin-metric-card p-4">
                <div className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">{messages.common.reservations}</div>
                <div className="mt-2 text-3xl font-semibold">{agenda.summary.reservationEvents}</div>
              </div>
              <div className="admin-metric-card p-4">
                <div className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">{messages.common.groups}</div>
                <div className="mt-2 text-3xl font-semibold">{agenda.summary.classEvents}</div>
              </div>
              <div className="admin-metric-card p-4">
                <div className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">{messages.common.tournaments}</div>
                <div className="mt-2 text-3xl font-semibold">{agenda.summary.matchEvents}</div>
              </div>
              <div className="admin-metric-card p-4">
                <div className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">{messages.adminReservations.busyCourts}</div>
                <div className="mt-2 text-3xl font-semibold">{agenda.summary.busyCourts}</div>
              </div>
              <div className="admin-metric-card p-4">
                <div className="text-xs uppercase tracking-[0.2em] text-[var(--muted)]">{messages.adminReservations.pendingAssignments}</div>
                <div className="mt-2 text-3xl font-semibold">{agenda.summary.pendingSchedules}</div>
              </div>
            </div>

            <div className="space-y-4">
              {agenda.courts.length > 0 ? (
                <div className="space-y-3">
                  <div className="admin-soft-panel flex flex-col gap-3 p-4 md:flex-row md:items-center md:justify-between">
                    <div>
                      <div className="flex items-center gap-2 text-sm font-semibold">
                        <Sparkles className="h-4 w-4 text-[var(--accent-strong)]" />
                        {copy.createFromCalendar}
                      </div>
                      <p className="mt-1 text-sm text-[var(--muted)]">{copy.slotHint}</p>
                    </div>
                    <Badge variant="accent">
                      {schedulerResources.length} {messages.common.courts.toLowerCase()}
                    </Badge>
                  </div>

                  <AdminScheduler
                    locale={locale}
                    date={agenda.week.start}
                    resources={schedulerResources}
                    events={schedulerEvents}
                    onNavigate={navigateToWeek}
                    onSelectSlot={handleCalendarSlotSelect}
                  />
                </div>
              ) : (
                <div className="admin-empty-state px-5 py-8 text-sm">
                  {messages.adminReservations.empty}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {agenda.pendingSchedules.length > 0 ? (
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-[20px] border border-amber-500/20 bg-amber-500/10 text-amber-300">
                  <ShieldAlert className="h-5 w-5" />
                </div>
                <div>
                  <CardTitle>{messages.adminReservations.unassignedSchedulesTitle}</CardTitle>
                  <CardDescription>{messages.adminReservations.unassignedSchedulesDescription}</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="grid gap-3 md:grid-cols-2">
              {agenda.pendingSchedules.map((schedule) => (
                <div key={schedule.id} className="admin-soft-panel p-4">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-amber-300" />
                    <div className="font-semibold">{schedule.classGroupName}</div>
                  </div>
                  <div className="mt-2 text-sm text-[var(--muted)]">
                    {messages.weekday[schedule.weekday]} · {minutesToLabel(schedule.startMinute)} - {minutesToLabel(schedule.endMinute)}
                  </div>
                  {schedule.teacherName ? <div className="mt-1 text-sm text-[var(--muted)]">{schedule.teacherName}</div> : null}
                </div>
              ))}
            </CardContent>
          </Card>
        ) : null}

        <Card>
          <CardHeader>
            <CardTitle>{messages.adminReservations.recentTitle}</CardTitle>
            <CardDescription>{messages.adminReservations.recentDescription}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {reservations.map((reservation) => (
              <div
                key={reservation.id}
                className="admin-soft-panel p-4"
              >
                <div className="flex flex-col gap-3 xl:flex-row xl:items-start xl:justify-between">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="font-semibold">{reservation.title}</div>
                      <Badge variant={reservation.status === "CANCELED" ? "danger" : "accent"}>
                        {messages.reservationStatus[reservation.status]}
                      </Badge>
                      <Badge variant="neutral">{messages.reservationType[reservation.type]}</Badge>
                    </div>
                    <div className="text-sm text-[var(--muted)]">
                      {reservation.court.name}
                      {reservation.classGroup ? ` · ${reservation.classGroup.name}` : ""}
                    </div>
                  </div>
                  {reservation.status !== "CANCELED" ? (
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={busyReservationId === reservation.id}
                      onClick={() => onCancelReservation(reservation.id)}
                    >
                      {busyReservationId === reservation.id ? "..." : copy.cancel}
                    </Button>
                  ) : null}
                </div>

                <div className="mt-4 grid gap-3 lg:grid-cols-4">
                  <div className="admin-subtle-panel p-3">
                    <div className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">{messages.common.start}</div>
                    <div className="mt-2 text-sm font-semibold">{formatDateTime(reservation.startsAt, locale)}</div>
                  </div>
                  <div className="admin-subtle-panel p-3">
                    <div className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">{messages.common.end}</div>
                    <div className="mt-2 text-sm font-semibold">{formatDateTime(reservation.endsAt, locale)}</div>
                  </div>
                  <div className="admin-subtle-panel p-3">
                    <div className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">{copy.customerLabel}</div>
                    <div className="mt-2 text-sm font-semibold">{reservation.customerName ?? copy.noCustomer}</div>
                  </div>
                  <div className="admin-subtle-panel p-3">
                    <div className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">{messages.common.price}</div>
                    <div className="mt-2 text-sm font-semibold">
                      {reservation.priceCents ? `${(reservation.priceCents / 100).toFixed(2)} ${reservation.currency}` : copy.noAmount}
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {reservations.length === 0 ? (
              <div className="admin-empty-state px-5 py-8 text-sm">
                {messages.adminReservations.empty}
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>

      <div ref={createCardRef}>
        <Card className="h-fit 2xl:sticky 2xl:top-4">
          <CardHeader>
            <CardTitle>{messages.adminReservations.createTitle}</CardTitle>
            <CardDescription>{messages.adminReservations.createDescription}</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
                <FormTextField
                  control={form.control}
                  name="title"
                  label={messages.common.name}
                  placeholder={messages.adminReservations.titlePlaceholder}
                  required
                />
                <div className="grid gap-4 sm:grid-cols-2">
                  <FormSelectField
                    control={form.control}
                    name="courtId"
                    label={messages.common.courts}
                    options={courts.map((court) => ({ value: court.id, label: court.name }))}
                  />
                  <FormSelectField
                    control={form.control}
                    name="type"
                    label={messages.common.type}
                    options={Object.entries(messages.reservationType).map(([value, label]) => ({
                      value,
                      label,
                    }))}
                  />
                </div>
                <FormSelectField
                  control={form.control}
                  name="classGroupId"
                  label={messages.common.groups}
                  placeholder={copy.noLinkedGroup}
                  options={classGroups.map((group) => ({ value: group.id, label: group.name }))}
                />
                <div className="grid gap-4 sm:grid-cols-2">
                  <FormDateTimeField
                    control={form.control}
                    name="startsAt"
                    label={messages.common.start}
                    locale={locale}
                    defaultTime="09:00"
                  />
                  <FormDateTimeField
                    control={form.control}
                    name="endsAt"
                    label={messages.common.end}
                    locale={locale}
                    defaultTime="10:30"
                    min={form.watch("startsAt") || undefined}
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <FormTextField
                    control={form.control}
                    name="customerName"
                    label={copy.customerLabel}
                    placeholder={messages.adminReservations.customerPlaceholder}
                  />
                  <FormTextField control={form.control} name="priceCents" type="number" label={`${messages.common.price} (céntimos)`} />
                </div>
                <FormTextareaField control={form.control} name="notes" label={messages.common.data} placeholder={copy.reservationNotes} />
                {submitError ? <p className="text-sm font-medium text-[var(--danger)]">{submitError}</p> : null}
                <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
                  {form.formState.isSubmitting ? "..." : messages.adminReservations.createButton}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
