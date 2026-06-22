import { prisma } from "../src/lib/db/prisma";

const permissions = [
  { key: "club:read", description: "Ver datos del club" },
  { key: "club:manage", description: "Administrar club" },
  { key: "court:manage", description: "Administrar pistas" },
  { key: "class:manage", description: "Administrar grupos y horarios de clases" },
  { key: "reservation:manage", description: "Administrar reservas de pistas" },
  { key: "tournament:read", description: "Ver torneos" },
  { key: "tournament:manage", description: "Administrar torneos" },
  { key: "registration:manage", description: "Administrar inscripciones" },
  { key: "match:manage", description: "Administrar partidos (creación/edición)" },
  { key: "match:score", description: "Introducir resultados" },
  { key: "payments:manage", description: "Administrar pagos" },
  { key: "users:manage", description: "Administrar usuarios" },
  { key: "audit:read", description: "Leer auditoría" },
] as const;

const roles = [
  {
    key: "SUPER_ADMIN",
    name: "Super Admin",
    permissions: permissions.map((p) => p.key),
  },
  {
    key: "ORGANIZER",
    name: "Organizador",
    permissions: [
      "club:read",
      "court:manage",
      "class:manage",
      "reservation:manage",
      "tournament:read",
      "tournament:manage",
      "registration:manage",
      "match:manage",
      "users:manage",
    ],
  },
  {
    key: "REFEREE",
    name: "Árbitro",
    permissions: ["club:read", "tournament:read", "match:score"],
  },
  {
    key: "USER",
    name: "Usuario",
    permissions: ["club:read", "tournament:read"],
  },
] as const;

async function main() {
  for (const p of permissions) {
    await prisma.permission.upsert({
      where: { key: p.key },
      update: { description: p.description },
      create: { key: p.key, description: p.description },
    });
  }

  for (const r of roles) {
    const role = await prisma.role.upsert({
      where: { key: r.key },
      update: { name: r.name },
      create: { key: r.key, name: r.name },
    });

    // Vincular permisos
    const perms = await prisma.permission.findMany({
      where: { key: { in: r.permissions as unknown as string[] } },
      select: { id: true },
    });

    // Estrategia simple: borrar vínculos y recrear (solo seed)
    await prisma.rolePermission.deleteMany({ where: { roleId: role.id } });
    await prisma.rolePermission.createMany({
      data: perms.map((p: (typeof perms)[number]) => ({ roleId: role.id, permissionId: p.id })),
      skipDuplicates: true,
    });
  }

  // Club demo opcional
  const clubSlug = "demo-club";
  await prisma.club.upsert({
    where: { slug: clubSlug },
    update: {},
    create: {
      name: "Club Demo",
      slug: clubSlug,
      city: "Madrid",
      country: "ES",
    },
  });

  const demoClub = await prisma.club.findUnique({ where: { slug: clubSlug } });
  if (!demoClub) return;

  await prisma.court.createMany({
    data: [
      {
        clubId: demoClub.id,
        name: "Pista Central",
        surface: "PANORAMIC",
        isIndoor: false,
      },
      {
        clubId: demoClub.id,
        name: "Pista 2",
        surface: "STANDARD",
        isIndoor: true,
      },
    ],
    skipDuplicates: true,
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
