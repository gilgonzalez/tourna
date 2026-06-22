import { prisma } from "@/lib/db/prisma";
import { requirePermission } from "@/modules/auth/server/rbac";

import {
  getDateKey,
  getWeekRange,
  listUnifiedAgendaEventsForWeek,
  parseAgendaDate,
} from "./facility.availability";

export async function listAdminCourts() {
  const ctx = await requirePermission("court:manage");

  return prisma.court.findMany({
    where: { clubId: ctx.clubId, deletedAt: null },
    orderBy: [{ isActive: "desc" }, { name: "asc" }],
    include: {
      _count: {
        select: {
          matches: true,
          reservations: true,
          schedules: true,
        },
      },
    },
  });
}

export async function listClassGroupDependencies() {
  const ctx = await requirePermission("class:manage");

  return prisma.court.findMany({
    where: { clubId: ctx.clubId, deletedAt: null, isActive: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });
}

export async function listAdminClassGroups() {
  const ctx = await requirePermission("class:manage");

  return prisma.classGroup.findMany({
    where: { clubId: ctx.clubId, deletedAt: null },
    orderBy: [{ isActive: "desc" }, { name: "asc" }],
    include: {
      schedules: {
        where: { isActive: true },
        orderBy: [{ weekday: "asc" }, { startMinute: "asc" }],
        include: {
          court: {
            select: { id: true, name: true },
          },
        },
      },
      _count: {
        select: { reservations: true },
      },
    },
  });
}

export async function listReservationDependencies() {
  const ctx = await requirePermission("reservation:manage");

  const [courts, classGroups] = await prisma.$transaction([
    prisma.court.findMany({
      where: { clubId: ctx.clubId, deletedAt: null, isActive: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
    prisma.classGroup.findMany({
      where: { clubId: ctx.clubId, deletedAt: null, isActive: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  return { courts, classGroups };
}

export async function listAdminReservations() {
  const ctx = await requirePermission("reservation:manage");

  return prisma.reservation.findMany({
    where: { clubId: ctx.clubId },
    orderBy: [{ startsAt: "asc" }, { createdAt: "desc" }],
    include: {
      court: {
        select: { id: true, name: true },
      },
      classGroup: {
        select: { id: true, name: true },
      },
      createdByUser: {
        select: { id: true, name: true, email: true },
      },
    },
  });
}

export async function getAdminReservationAgenda(week?: string) {
  const ctx = await requirePermission("reservation:manage");
  const weekRange = getWeekRange(parseAgendaDate(week));

  const courts = await prisma.court.findMany({
    where: { clubId: ctx.clubId, deletedAt: null },
    orderBy: [{ isActive: "desc" }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      surface: true,
      isIndoor: true,
      isActive: true,
    },
  });

  const { events, pendingSchedules } = await listUnifiedAgendaEventsForWeek({
    clubId: ctx.clubId,
    weekStart: weekRange.start,
    weekEnd: weekRange.end,
  });

  const days = weekRange.days.map((day) => ({
    key: getDateKey(day),
    date: day,
  }));

  return {
    week: {
      start: weekRange.start,
      end: weekRange.end,
      previousStart: weekRange.previousStart,
      nextStart: weekRange.nextStart,
      days,
    },
    summary: {
      totalEvents: events.length,
      reservationEvents: events.filter((event) => event.source === "reservation").length,
      classEvents: events.filter((event) => event.source === "class").length,
      matchEvents: events.filter((event) => event.source === "match").length,
      busyCourts: new Set(events.map((event) => event.courtId)).size,
      pendingSchedules: pendingSchedules.length,
    },
    pendingSchedules,
    courts: courts.map((court: (typeof courts)[number]) => ({
      ...court,
      days: days.map((day) => ({
        ...day,
        events: events.filter(
          (event) => event.courtId === court.id && getDateKey(event.startsAt) === day.key,
        ),
      })),
    })),
  };
}
