import { prisma } from "@/lib/db/prisma";
import { requirePermission } from "@/modules/auth/server/rbac";

export async function listAdminMembers() {
  const ctx = await requirePermission("users:manage");

  return prisma.clubMember.findMany({
    where: { clubId: ctx.clubId },
    orderBy: [{ isActive: "desc" }, { createdAt: "asc" }],
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          status: true,
          createdAt: true,
        },
      },
      role: {
        select: {
          id: true,
          key: true,
          name: true,
        },
      },
    },
  });
}

export async function listAssignableRoles() {
  const ctx = await requirePermission("users:manage");

  void ctx;

  return prisma.role.findMany({
    orderBy: { name: "asc" },
    select: { id: true, key: true, name: true },
  });
}
