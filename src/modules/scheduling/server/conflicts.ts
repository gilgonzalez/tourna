import { prisma } from "@/lib/db/prisma";

export async function hasCourtConflict(params: {
  courtId: string;
  start: Date;
  durationMin: number;
  excludeMatchId?: string;
}) {
  const end = new Date(params.start.getTime() + params.durationMin * 60_000);

  const conflict = await prisma.match.findFirst({
    where: {
      courtId: params.courtId,
      deletedAt: null,
      id: params.excludeMatchId ? { not: params.excludeMatchId } : undefined,
      status: { in: ["SCHEDULED", "IN_PROGRESS"] },
      scheduledAt: { not: null, lt: end, gt: new Date(params.start.getTime() - 24 * 60_000) },
    },
    select: { id: true, scheduledAt: true, durationMin: true },
  });

  if (!conflict?.scheduledAt) return { ok: true as const };

  const conflictEnd = new Date(conflict.scheduledAt.getTime() + conflict.durationMin * 60_000);
  const overlaps = conflict.scheduledAt < end && conflictEnd > params.start;

  return overlaps
    ? { ok: false as const, conflict }
    : { ok: true as const };
}

