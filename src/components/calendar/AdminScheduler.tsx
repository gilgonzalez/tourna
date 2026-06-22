"use client";

import { Calendar as BigCalendar, Views, type EventProps, type ResourceHeaderProps, type SlotInfo, type View } from "react-big-calendar";
import { LayoutGrid, Rows3 } from "lucide-react";
import { useMemo, useState } from "react";

import { getBigCalendarLocalizer } from "@/lib/calendar/shared";
import type { Locale } from "@/lib/i18n/config";
import { cn } from "@/lib/ui/cn";

import { Button } from "@/components/ui/button";

export type AdminSchedulerResource = {
  id: string;
  title: string;
  subtitle?: string | null;
  isActive?: boolean;
};

export type AdminSchedulerEvent = {
  id: string;
  resourceId: string;
  title: string;
  subtitle?: string | null;
  start: Date;
  end: Date;
  source: "reservation" | "class" | "match";
  label: string;
};

type AdminSchedulerProps = {
  locale: Locale;
  date: Date;
  resources: AdminSchedulerResource[];
  events: AdminSchedulerEvent[];
  onNavigate: (date: Date) => void;
  onSelectSlot?: (slotInfo: SlotInfo) => void;
};

function SchedulerEventCard({ event }: EventProps<AdminSchedulerEvent>) {
  return (
    <div className="flex h-full min-h-0 flex-col gap-1 overflow-hidden rounded-[18px] border border-white/10 bg-transparent p-2 text-[11px] leading-tight">
      <div className="truncate text-[10px] font-semibold uppercase tracking-[0.18em] opacity-80">{event.label}</div>
      <div className="truncate text-sm font-semibold">{event.title}</div>
      {event.subtitle ? <div className="truncate text-[11px] opacity-85">{event.subtitle}</div> : null}
    </div>
  );
}

function SchedulerResourceHeader({ resource }: ResourceHeaderProps<AdminSchedulerResource>) {
  return (
    <div className="flex min-w-0 flex-col gap-1 px-2 py-1">
      <div className="truncate text-sm font-semibold">{resource.title}</div>
      {resource.subtitle ? <div className="truncate text-xs text-[var(--muted)]">{resource.subtitle}</div> : null}
    </div>
  );
}

export default function AdminScheduler({
  locale,
  date,
  resources,
  events,
  onNavigate,
  onSelectSlot,
}: AdminSchedulerProps) {
  const [view, setView] = useState<View>(Views.WEEK);

  const copy = useMemo(
    () =>
      locale === "es"
        ? {
            week: "Semana",
            day: "Día",
            today: "Hoy",
            previous: "Anterior",
            next: "Siguiente",
            noEvents: "Sin eventos en este rango",
            reservation: "Reserva",
            class: "Clase",
            match: "Partido",
          }
        : {
            week: "Week",
            day: "Day",
            today: "Today",
            previous: "Previous",
            next: "Next",
            noEvents: "No events in this range",
            reservation: "Reservation",
            class: "Class",
            match: "Match",
          },
    [locale],
  );

  const localizer = useMemo(() => getBigCalendarLocalizer(locale), [locale]);
  const min = useMemo(() => new Date(1970, 0, 1, 7, 0, 0, 0), []);
  const max = useMemo(() => new Date(1970, 0, 1, 23, 0, 0, 0), []);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <Button variant={view === Views.WEEK ? "default" : "secondary"} size="sm" onClick={() => setView(Views.WEEK)}>
            <LayoutGrid className="h-4 w-4" />
            {copy.week}
          </Button>
          <Button variant={view === Views.DAY ? "default" : "secondary"} size="sm" onClick={() => setView(Views.DAY)}>
            <Rows3 className="h-4 w-4" />
            {copy.day}
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--muted)]">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface-strong)] px-3 py-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-sky-500" />
            {copy.reservation}
          </div>
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface-strong)] px-3 py-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
            {copy.class}
          </div>
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface-strong)] px-3 py-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-lime-500" />
            {copy.match}
          </div>
        </div>
      </div>

      <div className="admin-soft-panel overflow-hidden p-2 md:p-3">
        <div className="admin-big-calendar">
          <BigCalendar<AdminSchedulerEvent, AdminSchedulerResource>
            culture={locale}
            date={date}
            dayLayoutAlgorithm="no-overlap"
            defaultView={Views.WEEK}
            enableAutoScroll
            events={events}
            localizer={localizer}
            max={max}
            min={min}
            messages={{
              today: copy.today,
              previous: copy.previous,
              next: copy.next,
              noEventsInRange: copy.noEvents,
              week: copy.week,
              day: copy.day,
            }}
            onNavigate={onNavigate}
            onSelectSlot={onSelectSlot}
            onView={setView}
            popup
            resourceAccessor="resourceId"
            resourceIdAccessor="id"
            resourceTitleAccessor="title"
            resources={resources}
            selectable="ignoreEvents"
            step={30}
            timeslots={2}
            toolbar
            view={view}
            views={[Views.WEEK, Views.DAY]}
            components={{
              event: SchedulerEventCard,
              resourceHeader: SchedulerResourceHeader,
            }}
            eventPropGetter={(event) => ({
              className: cn(
                "admin-scheduler-event",
                event.source === "reservation" && "admin-scheduler-event--reservation",
                event.source === "class" && "admin-scheduler-event--class",
                event.source === "match" && "admin-scheduler-event--match",
              ),
            })}
            formats={{
              dayRangeHeaderFormat: ({ start, end }) =>
                `${start.toLocaleDateString(locale === "es" ? "es-ES" : "en-US", {
                  day: "2-digit",
                  month: "short",
                })} - ${end.toLocaleDateString(locale === "es" ? "es-ES" : "en-US", {
                  day: "2-digit",
                  month: "short",
                })}`,
              dayHeaderFormat: (day) =>
                day.toLocaleDateString(locale === "es" ? "es-ES" : "en-US", {
                  weekday: "long",
                  day: "2-digit",
                  month: "long",
                }),
              weekdayFormat: (day) =>
                day.toLocaleDateString(locale === "es" ? "es-ES" : "en-US", {
                  weekday: "short",
                }),
              eventTimeRangeFormat: ({ start, end }) =>
                `${start.toLocaleTimeString(locale === "es" ? "es-ES" : "en-US", {
                  hour: "2-digit",
                  minute: "2-digit",
                })} - ${end.toLocaleTimeString(locale === "es" ? "es-ES" : "en-US", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}`,
              timeGutterFormat: (day) =>
                day.toLocaleTimeString(locale === "es" ? "es-ES" : "en-US", {
                  hour: "2-digit",
                  minute: "2-digit",
                }),
            }}
          />
        </div>
      </div>
    </div>
  );
}
