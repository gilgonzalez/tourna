"use server";

import { prisma } from "@/lib/db/prisma";
import { requirePermission } from "@/modules/auth/server/rbac";
import { createTournamentSchema, type CreateTournamentInput } from "./tournament.schemas";

async function tournamentSlugExists(clubId: string, slug: string) {
  const tournament = await prisma.tournament.findFirst({
    where: { clubId, slug, deletedAt: null },
    select: { id: true },
  });

  return Boolean(tournament);
}

async function createDuplicateTournamentSlug(clubId: string, baseSlug: string) {
  let suffix = 1;
  let candidate = `${baseSlug}-copia`;

  while (await tournamentSlugExists(clubId, candidate)) {
    suffix += 1;
    candidate = `${baseSlug}-copia-${suffix}`;
  }

  return candidate;
}

export async function createTournament(input: CreateTournamentInput) {
  const data = createTournamentSchema.parse(input);
  const ctx = await requirePermission("tournament:manage");

  if (await tournamentSlugExists(ctx.clubId, data.slug)) {
    throw new Error("Ya existe un torneo con ese slug en este club.");
  }

  return prisma.tournament.create({
    data: {
      clubId: ctx.clubId,
      name: data.name,
      slug: data.slug,
      description: data.description,
      startDate: data.startDate,
      endDate: data.endDate,
      priceCents: data.priceCents,
      currency: data.currency,
      maxTeams: data.maxTeams,
      locationName: data.locationName,
      city: data.city,
      status: "DRAFT",
    },
  });
}

export async function publishTournament(tournamentId: string) {
  const ctx = await requirePermission("tournament:manage");

  const t = await prisma.tournament.findFirst({
    where: { id: tournamentId, clubId: ctx.clubId, deletedAt: null },
    select: { id: true },
  });
  if (!t) throw new Error("Torneo no encontrado");

  return prisma.tournament.update({
    where: { id: tournamentId },
    data: { publishedAt: new Date() },
  });
}

export async function duplicateTournament(tournamentId: string) {
  const ctx = await requirePermission("tournament:manage");
  const base = await prisma.tournament.findFirst({
    where: { id: tournamentId, clubId: ctx.clubId, deletedAt: null },
    include: { categories: true, rules: true, sponsors: true },
  });
  if (!base) throw new Error("Torneo no encontrado");

  const slug = await createDuplicateTournamentSlug(base.clubId, base.slug);

  return prisma.tournament.create({
    data: {
      clubId: base.clubId,
      name: `${base.name} (copia)`,
      slug,
      description: base.description,
      posterUrl: base.posterUrl,
      status: "DRAFT",
      startDate: base.startDate,
      endDate: base.endDate,
      priceCents: base.priceCents,
      currency: base.currency,
      maxTeams: base.maxTeams,
      locationName: base.locationName,
      addressLine: base.addressLine,
      city: base.city,
      region: base.region,
      postalCode: base.postalCode,
      country: base.country,
      rules: {
        create: base.rules.map((r: (typeof base.rules)[number]) => ({
          title: r.title,
          content: r.content,
          order: r.order,
        })),
      },
      categories: {
        create: base.categories.map((c: (typeof base.categories)[number]) => ({
          name: c.name,
          description: c.description,
          format: c.format,
          maxTeams: c.maxTeams,
          groupsCount: c.groupsCount,
          qualifiedPerGroup: c.qualifiedPerGroup,
          bracketSize: c.bracketSize,
        })),
      },
      sponsors: {
        create: base.sponsors.map((s: (typeof base.sponsors)[number]) => ({
          sponsorId: s.sponsorId,
          order: s.order,
        })),
      },
    },
  });
}
