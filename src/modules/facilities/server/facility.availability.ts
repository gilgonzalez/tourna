import { prisma } from "@/lib/db/prisma";

type MatchStatus = "PENDING" | "SCHEDULED" | "IN_PROGRESS" | "FINISHED" | "SUSPENDED" | "CANCELED";
type ReservationStatus = "PENDING" | "CONFIRMED" | "CANCELED" | "COMPLETED";
type ReservationType = "PLAY" | "CLASS" | "TOURNAMENT" | "BLOCKED";
type Weekday = "MONDAY" | "TUESDAY" | "WEDNESDAY" | "THURSDAY" | "FRIDAY" | "SATURDAY" | "SUNDAY";

const ACTIVE_MATCH_STATUSES: MatchStatus[] = ["SCHEDULED", "IN_PROGRESS"];
const OCCUPYING_RESERVATION_STATUSES: ReservationStatus[] = ["PENDING", "CONFIRMED", "COMPLETED"];

export type UnifiedAgendaEvent = {
  id: string;
  sourceId: string;
  source: "reservation" | "class" | "match";
  courtId: string;
  title: string;
  subtitle: string | null;
  startsAt: Date;
  endsAt: Date;
  reservationType?: ReservationType;
  reservationStatus?: ReservationStatus;
  matchStatus?: MatchStatus;
};

export type PendingScheduleItem = {
  id: string;
  classGroupName: string;
  teacherName: string | null;
  weekday: Weekday;
  startMinute: number;
  endMinute: number;
  startsOn: Date | null;
  endsOn: Date | null;
  notes: string | null;
};

type WeekRange = {
  start: Date;
  end: Date;
  previousStart: Date;
  nextStart: Date;
  days: Date[];
};

type ScheduleRecord = {
  id: string;
  courtId: string | null;
  weekday: Weekday;
  startMinute: number;
  endMinute: number;
  startsOn: Date | null;
  endsOn: Date | null;
  notes: string | null;
  classGroup: {
    id: string;
    name: string;
    teacherName: string | null;
  };
  court?: {
    id: string;
    name: string;
  } | null;
};

export function parseAgendaDate(value?: string) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return new Date();
  }

  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day, 12, 0, 0, 0);
}

export function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0);
}

export function endOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 999);
}

export function addDays(date: Date, amount: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + amount);
  return next;
}

export function getWeekRange(anchorDate: Date): WeekRange {
  const start = startOfDay(anchorDate);
  const dayOffset = (start.getDay() + 6) % 7;
  start.setDate(start.getDate() - dayOffset);

  const end = addDays(start, 7);
  const days = Array.from({ length: 7 }, (_, index) => addDays(start, index));

  return {
    start,
    end,
    previousStart: addDays(start, -7),
    nextStart: addDays(start, 7),
    days,
  };
}

export function getDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function minutesToTimeLabel(minute: number) {
  const hours = Math.floor(minute / 60);
  const minutes = minute % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

export function getWeekdayKey(date: Date): Weekday {
  const weekdays: Weekday[] = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];
  return weekdays[date.getDay()]!;
}

export function rangesOverlap(rangeAStart: Date, rangeAEnd: Date, rangeBStart: Date, rangeBEnd: Date) {
  return rangeAStart < rangeBEnd && rangeAEnd > rangeBStart;
}

function getDatesInRange(rangeStart: Date, rangeEnd: Date) {
  const days: Date[] = [];
  let current = startOfDay(rangeStart);

  while (current < rangeEnd) {
    days.push(current);
    current = addDays(current, 1);
  }

  return days;
}

function buildOccurrenceDate(day: Date, minute: number) {
  const hours = Math.floor(minute / 60);
  const minutes = minute % 60;
  return new Date(day.getFullYear(), day.getMonth(), day.getDate(), hours, minutes, 0, 0);
}

function isScheduleActiveOnDate(schedule: ScheduleRecord, day: Date) {
  if (schedule.startsOn && endOfDay(day) < startOfDay(schedule.startsOn)) {
    return false;
  }

  if (schedule.endsOn && startOfDay(day) > endOfDay(schedule.endsOn)) {
    return false;
  }

  return schedule.weekday === getWeekdayKey(day);
}

function expandScheduleOccurrences(
  schedules: ScheduleRecord[],
  rangeStart: Date,
  rangeEnd: Date,
) {
  const days = getDatesInRange(rangeStart, rangeEnd);

  return schedules.flatMap((schedule) =>
    days.flatMap((day) => {
      if (!schedule.courtId || !isScheduleActiveOnDate(schedule, day)) {
        return [];
      }

      const startsAt = buildOccurrenceDate(day, schedule.startMinute);
      const endsAt = buildOccurrenceDate(day, schedule.endMinute);

      if (!rangesOverlap(startsAt, endsAt, rangeStart, rangeEnd)) {
        return [];
      }

      return [
        {
          id: `${schedule.id}-${getDateKey(day)}`,
          sourceId: schedule.id,
          source: "class" as const,
          courtId: schedule.courtId,
          title: schedule.classGroup.name,
          subtitle: schedule.classGroup.teacherName,
          startsAt,
          endsAt,
        },
      ];
    }),
  );
}

export async function listUnifiedAgendaEventsForWeek(params: {
  clubId: string;
  weekStart: Date;
  weekEnd: Date;
}) {
  const [reservations, schedules, matches] = await prisma.$transaction([
    prisma.reservation.findMany({
      where: {
        clubId: params.clubId,
        status: { in: OCCUPYING_RESERVATION_STATUSES },
        startsAt: { lt: params.weekEnd },
        endsAt: { gt: params.weekStart },
      },
      select: {
        id: true,
        title: true,
        type: true,
        status: true,
        startsAt: true,
        endsAt: true,
        customerName: true,
        courtId: true,
        classGroup: {
          select: {
            name: true,
          },
        },
      },
    }),
    prisma.classGroupSchedule.findMany({
      where: {
        isActive: true,
        classGroup: {
          clubId: params.clubId,
          deletedAt: null,
          isActive: true,
        },
      },
      select: {
        id: true,
        courtId: true,
        weekday: true,
        startMinute: true,
        endMinute: true,
        startsOn: true,
        endsOn: true,
        notes: true,
        classGroup: {
          select: {
            id: true,
            name: true,
            teacherName: true,
          },
        },
      },
    }),
    prisma.match.findMany({
      where: {
        deletedAt: null,
        status: { in: ACTIVE_MATCH_STATUSES },
        scheduledAt: {
          not: null,
          lt: params.weekEnd,
          gte: addDays(params.weekStart, -1),
        },
        tournament: {
          clubId: params.clubId,
        },
        courtId: {
          not: null,
        },
      },
      select: {
        id: true,
        courtId: true,
        scheduledAt: true,
        durationMin: true,
        status: true,
        tournament: {
          select: {
            name: true,
          },
        },
        category: {
          select: {
            name: true,
          },
        },
      },
    }),
  ]);

  const reservationEvents: UnifiedAgendaEvent[] = reservations.map((reservation: (typeof reservations)[number]) => ({
    id: reservation.id,
    sourceId: reservation.id,
    source: "reservation",
    courtId: reservation.courtId,
    title: reservation.title,
    subtitle: reservation.classGroup?.name ?? reservation.customerName,
    startsAt: reservation.startsAt,
    endsAt: reservation.endsAt,
    reservationType: reservation.type,
    reservationStatus: reservation.status,
  }));

  const classEvents = expandScheduleOccurrences(schedules, params.weekStart, params.weekEnd);

  const matchEvents: UnifiedAgendaEvent[] = matches.flatMap((match: (typeof matches)[number]) => {
    if (!match.courtId || !match.scheduledAt) {
      return [];
    }

    const startsAt = match.scheduledAt;
    const endsAt = new Date(match.scheduledAt.getTime() + match.durationMin * 60_000);

    if (!rangesOverlap(startsAt, endsAt, params.weekStart, params.weekEnd)) {
      return [];
    }

    return [
      {
        id: match.id,
        sourceId: match.id,
        source: "match" as const,
        courtId: match.courtId,
        title: match.tournament.name,
        subtitle: match.category.name,
        startsAt,
        endsAt,
        matchStatus: match.status,
      },
    ];
  });

  const pendingSchedules: PendingScheduleItem[] = schedules
    .filter((schedule: (typeof schedules)[number]) => !schedule.courtId)
    .filter((schedule: (typeof schedules)[number]) =>
      getDatesInRange(params.weekStart, params.weekEnd).some((day) => isScheduleActiveOnDate(schedule, day)),
    )
    .map((schedule: (typeof schedules)[number]) => ({
      id: schedule.id,
      classGroupName: schedule.classGroup.name,
      teacherName: schedule.classGroup.teacherName,
      weekday: schedule.weekday,
      startMinute: schedule.startMinute,
      endMinute: schedule.endMinute,
      startsOn: schedule.startsOn,
      endsOn: schedule.endsOn,
      notes: schedule.notes,
    }));

  return {
    events: [...reservationEvents, ...classEvents, ...matchEvents].sort(
      (left, right) => left.startsAt.getTime() - right.startsAt.getTime(),
    ),
    pendingSchedules,
  };
}

export async function findCourtAvailabilityConflicts(params: {
  clubId: string;
  courtId: string;
  startsAt: Date;
  endsAt: Date;
}) {
  const [reservations, schedules, matches] = await prisma.$transaction([
    prisma.reservation.findMany({
      where: {
        clubId: params.clubId,
        courtId: params.courtId,
        status: { in: OCCUPYING_RESERVATION_STATUSES },
        startsAt: { lt: params.endsAt },
        endsAt: { gt: params.startsAt },
      },
      select: {
        id: true,
        title: true,
        type: true,
        status: true,
        startsAt: true,
        endsAt: true,
        customerName: true,
        classGroup: {
          select: {
            name: true,
          },
        },
      },
    }),
    prisma.classGroupSchedule.findMany({
      where: {
        courtId: params.courtId,
        isActive: true,
        classGroup: {
          clubId: params.clubId,
          deletedAt: null,
          isActive: true,
        },
      },
      select: {
        id: true,
        courtId: true,
        weekday: true,
        startMinute: true,
        endMinute: true,
        startsOn: true,
        endsOn: true,
        notes: true,
        classGroup: {
          select: {
            id: true,
            name: true,
            teacherName: true,
          },
        },
      },
    }),
    prisma.match.findMany({
      where: {
        courtId: params.courtId,
        deletedAt: null,
        status: { in: ACTIVE_MATCH_STATUSES },
        scheduledAt: {
          not: null,
          lt: params.endsAt,
          gte: addDays(params.startsAt, -1),
        },
        tournament: {
          clubId: params.clubId,
        },
      },
      select: {
        id: true,
        courtId: true,
        scheduledAt: true,
        durationMin: true,
        status: true,
        tournament: {
          select: {
            name: true,
          },
        },
        category: {
          select: {
            name: true,
          },
        },
      },
    }),
  ]);

  const reservationEvents: UnifiedAgendaEvent[] = reservations.map((reservation: (typeof reservations)[number]) => ({
    id: reservation.id,
    sourceId: reservation.id,
    source: "reservation",
    courtId: params.courtId,
    title: reservation.title,
    subtitle: reservation.classGroup?.name ?? reservation.customerName,
    startsAt: reservation.startsAt,
    endsAt: reservation.endsAt,
    reservationType: reservation.type,
    reservationStatus: reservation.status,
  }));

  const classEvents = expandScheduleOccurrences(schedules, params.startsAt, params.endsAt);

  const matchEvents: UnifiedAgendaEvent[] = matches.flatMap((match: (typeof matches)[number]) => {
    if (!match.courtId || !match.scheduledAt) {
      return [];
    }

    const startsAt = match.scheduledAt;
    const endsAt = new Date(match.scheduledAt.getTime() + match.durationMin * 60_000);

    if (!rangesOverlap(startsAt, endsAt, params.startsAt, params.endsAt)) {
      return [];
    }

    return [
      {
        id: match.id,
        sourceId: match.id,
        source: "match" as const,
        courtId: params.courtId,
        title: match.tournament.name,
        subtitle: match.category.name,
        startsAt,
        endsAt,
        matchStatus: match.status,
      },
    ];
  });

  return [...reservationEvents, ...classEvents, ...matchEvents].sort(
    (left, right) => left.startsAt.getTime() - right.startsAt.getTime(),
  );
}
