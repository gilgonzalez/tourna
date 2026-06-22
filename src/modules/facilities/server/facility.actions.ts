"use server";

import { prisma } from "@/lib/db/prisma";
import { requirePermission, requireAnyPermission } from "@/modules/auth/server/rbac";

import {
  createClassGroupSchema,
  createCourtSchema,
  createReservationSchema,
  type CreateClassGroupInput,
  type CreateCourtInput,
  type CreateReservationInput,
} from "./facility.schemas";
import { findCourtAvailabilityConflicts, minutesToTimeLabel } from "./facility.availability";

function parseOptionalDate(value?: string) {
  if (!value) return undefined;

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

function describeAvailabilityConflict(conflict: Awaited<ReturnType<typeof findCourtAvailabilityConflicts>>[number]) {
  const timeRange = `${minutesToTimeLabel(conflict.startsAt.getHours() * 60 + conflict.startsAt.getMinutes())} - ${minutesToTimeLabel(
    conflict.endsAt.getHours() * 60 + conflict.endsAt.getMinutes(),
  )}`;

  if (conflict.source === "class") {
    return `La pista ya está ocupada por una clase (${conflict.title}) en la franja ${timeRange}.`;
  }

  if (conflict.source === "match") {
    return `La pista ya está ocupada por un partido (${conflict.title}) en la franja ${timeRange}.`;
  }

  return `La pista ya tiene una reserva (${conflict.title}) en la franja ${timeRange}.`;
}

async function ensureCourtNameAvailable(clubId: string, name: string) {
  const existing = await prisma.court.findFirst({
    where: { clubId, name, deletedAt: null },
    select: { id: true },
  });

  if (existing) {
    throw new Error("Ya existe una pista con ese nombre en este club.");
  }
}

export async function createCourt(input: CreateCourtInput) {
  const data = createCourtSchema.parse(input);
  const ctx = await requirePermission("court:manage");

  await ensureCourtNameAvailable(ctx.clubId, data.name);

  return prisma.court.create({
    data: {
      clubId: ctx.clubId,
      name: data.name,
      description: data.description,
      surface: data.surface,
      isIndoor: data.isIndoor,
      isActive: data.isActive,
    },
  });
}

export async function createClassGroup(input: CreateClassGroupInput) {
  const data = createClassGroupSchema.parse(input);
  const ctx = await requirePermission("class:manage");

  return prisma.classGroup.create({
    data: {
      clubId: ctx.clubId,
      name: data.name,
      description: data.description,
      teacherName: data.teacherName,
      level: data.level,
      maxParticipants: data.maxParticipants,
      priceCents: data.priceCents,
      currency: data.currency,
      isActive: data.isActive,
      schedules: {
        create: data.schedules
          .filter((schedule) => schedule.endMinute > schedule.startMinute)
          .map((schedule) => ({
            weekday: schedule.weekday,
            startMinute: schedule.startMinute,
            endMinute: schedule.endMinute,
            courtId: schedule.courtId,
            startsOn: parseOptionalDate(schedule.startsOn),
            endsOn: parseOptionalDate(schedule.endsOn),
            notes: schedule.notes,
          })),
      },
    },
  });
}

export async function createReservation(input: CreateReservationInput) {
  const data = createReservationSchema.parse(input);
  const ctx = await requirePermission("reservation:manage");
  const startsAt = new Date(data.startsAt);
  const endsAt = new Date(data.endsAt);

  const court = await prisma.court.findFirst({
    where: { id: data.courtId, clubId: ctx.clubId, deletedAt: null, isActive: true },
    select: { id: true },
  });
  if (!court) throw new Error("La pista no está disponible.");

  if (data.classGroupId) {
    const classGroup = await prisma.classGroup.findFirst({
      where: { id: data.classGroupId, clubId: ctx.clubId, deletedAt: null },
      select: { id: true },
    });
    if (!classGroup) throw new Error("El grupo seleccionado no existe.");
  }

  const conflicts = await findCourtAvailabilityConflicts({
    clubId: ctx.clubId,
    courtId: data.courtId,
    startsAt,
    endsAt,
  });

  if (conflicts.length > 0) {
    throw new Error(describeAvailabilityConflict(conflicts[0]!));
  }

  return prisma.reservation.create({
    data: {
      clubId: ctx.clubId,
      courtId: data.courtId,
      classGroupId: data.classGroupId || null,
      createdByUserId: ctx.userId,
      title: data.title,
      type: data.type,
      status: "CONFIRMED",
      startsAt,
      endsAt,
      customerName: data.customerName,
      customerEmail: data.customerEmail || undefined,
      customerPhone: data.customerPhone,
      priceCents: data.priceCents,
      currency: data.currency,
      notes: data.notes,
    },
  });
}

export async function cancelReservation(reservationId: string) {
  const ctx = await requirePermission("reservation:manage");

  const reservation = await prisma.reservation.findFirst({
    where: { id: reservationId, clubId: ctx.clubId },
    select: { id: true },
  });
  if (!reservation) throw new Error("Reserva no encontrada.");

  return prisma.reservation.update({
    where: { id: reservationId },
    data: {
      status: "CANCELED",
      canceledAt: new Date(),
    },
  });
}

export async function toggleCourtActive(courtId: string) {
  const ctx = await requirePermission("court:manage");
  const court = await prisma.court.findFirst({
    where: { id: courtId, clubId: ctx.clubId, deletedAt: null },
    select: { id: true, isActive: true },
  });
  if (!court) throw new Error("Pista no encontrada.");

  return prisma.court.update({
    where: { id: courtId },
    data: { isActive: !court.isActive },
  });
}

export async function toggleClassGroupActive(classGroupId: string) {
  const ctx = await requirePermission("class:manage");
  const classGroup = await prisma.classGroup.findFirst({
    where: { id: classGroupId, clubId: ctx.clubId, deletedAt: null },
    select: { id: true, isActive: true },
  });
  if (!classGroup) throw new Error("Grupo no encontrado.");

  return prisma.classGroup.update({
    where: { id: classGroupId },
    data: { isActive: !classGroup.isActive },
  });
}

export async function getFacilityDashboardCounts() {
  const ctx = await requireAnyPermission(["court:manage", "class:manage", "reservation:manage"]);

  const [courts, groups, reservations] = await prisma.$transaction([
    prisma.court.count({ where: { clubId: ctx.clubId, deletedAt: null } }),
    prisma.classGroup.count({ where: { clubId: ctx.clubId, deletedAt: null } }),
    prisma.reservation.count({ where: { clubId: ctx.clubId, startsAt: { gte: new Date() } } }),
  ]);

  return { courts, groups, reservations };
}
