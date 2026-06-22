import { z } from "zod";

export const tournamentStatusSchema = z.enum([
  "DRAFT",
  "OPEN_REGISTRATION",
  "CLOSED_REGISTRATION",
  "IN_PLAY",
  "FINISHED",
  "CANCELED",
]);

export const createTournamentSchema = z.object({
  name: z.string().min(3),
  slug: z
    .string()
    .min(3)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug inválido (usa kebab-case)"),
  description: z.string().max(5000).optional(),
  startDate: z.coerce.date(),
  endDate: z.coerce.date(),
  priceCents: z.coerce.number().int().nonnegative().optional(),
  currency: z.string().min(3).max(3).default("EUR"),
  maxTeams: z.coerce.number().int().positive().optional(),
  locationName: z.string().max(200).optional(),
  city: z.string().max(120).optional(),
});

export type CreateTournamentInput = z.infer<typeof createTournamentSchema>;

