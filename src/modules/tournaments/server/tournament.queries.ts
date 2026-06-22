import { prisma } from "@/lib/db/prisma";
import { requirePermission } from "@/modules/auth/server/rbac";

export async function listPublicTournaments(clubSlug?: string) {
  return prisma.tournament.findMany({
    where: {
      deletedAt: null,
      publishedAt: { not: null },
      club: {
        deletedAt: null,
        ...(clubSlug ? { slug: clubSlug } : {}),
      },
    },
    orderBy: { startDate: "asc" },
    select: {
      id: true,
      name: true,
      slug: true,
      startDate: true,
      endDate: true,
      city: true,
      posterUrl: true,
      status: true,
      club: { select: { name: true, slug: true, city: true } },
    },
  });
}

export async function getPublicClubBySlug(slug: string) {
  return prisma.club.findFirst({
    where: { slug, deletedAt: null },
    select: {
      id: true,
      name: true,
      slug: true,
      city: true,
      description: true,
    },
  });
}

export async function getPublicTournamentByClubAndSlug(clubSlug: string, tournamentSlug: string) {
  return prisma.tournament.findFirst({
    where: {
      slug: tournamentSlug,
      deletedAt: null,
      publishedAt: { not: null },
      club: { slug: clubSlug, deletedAt: null },
    },
    include: {
      club: true,
      categories: { where: { deletedAt: null }, orderBy: { name: "asc" } },
      rules: { orderBy: { order: "asc" } },
      sponsors: { include: { sponsor: true }, orderBy: { order: "asc" } },
    },
  });
}

export async function listAdminTournaments() {
  const ctx = await requirePermission("tournament:manage");
  return prisma.tournament.findMany({
    where: { clubId: ctx.clubId, deletedAt: null },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      slug: true,
      status: true,
      startDate: true,
      endDate: true,
      publishedAt: true,
      club: { select: { slug: true } },
    },
  });
}
