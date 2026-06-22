import { prisma } from "@/lib/db/prisma";
import type { PermissionKey } from "./permissions";
import { requireAuth } from "./requireAuth";

type UserAccessContext = {
  userId: string;
  clubId: string;
  roleKey: string;
  permissions: PermissionKey[];
};

async function getFirstActiveMembership(userId: string) {
  return prisma.clubMember.findFirst({
    where: { userId, isActive: true, club: { deletedAt: null } },
    include: { club: true, role: true },
    orderBy: { createdAt: "asc" },
  });
}

export async function getUserAccessContext(): Promise<UserAccessContext> {
  const session = await requireAuth();
  const userId = session.user?.id;
  if (!userId) {
    throw new Error("Sesión inválida.");
  }

  const membership = await getFirstActiveMembership(userId);
  if (!membership) {
    // En un producto real: pantalla de "sin club" + onboarding
    throw new Error("El usuario no pertenece a ningún club.");
  }

  const rolePerms = await prisma.rolePermission.findMany({
    where: { roleId: membership.roleId },
    include: { permission: true },
  });

  const permissions = rolePerms.map((rp: (typeof rolePerms)[number]) => rp.permission.key as PermissionKey);

  return {
    userId,
    clubId: membership.clubId,
    roleKey: membership.role.key,
    permissions,
  };
}

export async function requirePermission(permission: PermissionKey) {
  const ctx = await getUserAccessContext();
  if (ctx.roleKey === "SUPER_ADMIN") return ctx;
  if (ctx.permissions.includes(permission)) return ctx;
  throw new Error(`Permiso insuficiente: ${permission}`);
}

export async function requireAnyPermission(permissions: PermissionKey[]) {
  const ctx = await getUserAccessContext();
  if (ctx.roleKey === "SUPER_ADMIN") return ctx;
  if (permissions.some((p) => ctx.permissions.includes(p))) return ctx;
  throw new Error(`Permiso insuficiente. Requiere alguno de: ${permissions.join(", ")}`);
}
