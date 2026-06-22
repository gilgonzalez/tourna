"use server";

import { prisma } from "@/lib/db/prisma";
import { z } from "zod";

export const createRegistrationSchema = z.object({
  categoryId: z.string().cuid(),
  player1: z.object({
    firstName: z.string().min(1),
    lastName: z.string().min(1),
    email: z.string().email().optional(),
    phone: z.string().optional(),
  }),
  player2: z.object({
    firstName: z.string().min(1),
    lastName: z.string().min(1),
    email: z.string().email().optional(),
    phone: z.string().optional(),
  }),
});

type CreateRegistrationInput = z.infer<typeof createRegistrationSchema>;

export async function createRegistration(input: CreateRegistrationInput) {
  const data = createRegistrationSchema.parse(input);

  // En un producto real:
  // - validar estado del torneo (inscripción abierta)
  // - comprobar cupo / waitlist
  // - generar pago si procede

  return prisma.$transaction(async (tx) => {
    const p1 = await tx.participant.create({ data: data.player1 });
    const p2 = await tx.participant.create({ data: data.player2 });

    const team = await tx.team.create({
      data: {
        categoryId: data.categoryId,
        player1Id: p1.id,
        player2Id: p2.id,
      },
    });

    const reg = await tx.registration.create({
      data: {
        categoryId: data.categoryId,
        teamId: team.id,
        status: "PENDING",
        paymentStatus: "NOT_REQUIRED",
      },
    });

    return reg;
  });
}

