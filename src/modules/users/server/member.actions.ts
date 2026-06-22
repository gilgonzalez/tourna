"use server";

import { prisma } from "@/lib/db/prisma";
import { requirePermission } from "@/modules/auth/server/rbac";
import { z } from "zod";

const addClubMemberSchema = z.object({
  email: z.email(),
  name: z.string().max(120).optional(),
  roleId: z.string().cuid(),
});

const updateClubMemberSchema = z.object({
  membershipId: z.string().cuid(),
  roleId: z.string().cuid(),
  isActive: z.boolean(),
});

export async function addClubMember(input: z.infer<typeof addClubMemberSchema>) {
  const data = addClubMemberSchema.parse(input);
  const ctx = await requirePermission("users:manage");

  const role = await prisma.role.findUnique({ where: { id: data.roleId }, select: { id: true } });
  if (!role) throw new Error("Rol no encontrado.");

  const user = await prisma.user.upsert({
    where: { email: data.email },
    update: {
      name: data.name || undefined,
      status: "ACTIVE",
    },
    create: {
      email: data.email,
      name: data.name || data.email.split("@")[0],
      status: "ACTIVE",
    },
  });

  return prisma.clubMember.upsert({
    where: { clubId_userId: { clubId: ctx.clubId, userId: user.id } },
    update: {
      roleId: data.roleId,
      isActive: true,
    },
    create: {
      clubId: ctx.clubId,
      userId: user.id,
      roleId: data.roleId,
      isActive: true,
    },
  });
}

export async function updateClubMember(input: z.infer<typeof updateClubMemberSchema>) {
  const data = updateClubMemberSchema.parse(input);
  const ctx = await requirePermission("users:manage");

  const membership = await prisma.clubMember.findFirst({
    where: { id: data.membershipId, clubId: ctx.clubId },
    select: { id: true, userId: true },
  });
  if (!membership) throw new Error("Miembro no encontrado.");

  await prisma.clubMember.update({
    where: { id: data.membershipId },
    data: {
      roleId: data.roleId,
      isActive: data.isActive,
    },
  });

  return prisma.user.update({
    where: { id: membership.userId },
    data: {
      status: data.isActive ? "ACTIVE" : "DISABLED",
    },
  });
}
