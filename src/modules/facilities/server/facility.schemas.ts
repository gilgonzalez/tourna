import { z } from "zod";

export const courtSurfaceSchema = z.enum(["PANORAMIC", "STANDARD", "SINGLES", "MULTISPORT"]);
export const weekdaySchema = z.enum([
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
  "SUNDAY",
]);
export const reservationTypeSchema = z.enum(["PLAY", "CLASS", "TOURNAMENT", "BLOCKED"]);

export const createCourtSchema = z.object({
  name: z.string().min(2).max(120),
  description: z.string().max(1000).optional(),
  surface: courtSurfaceSchema.default("PANORAMIC"),
  isIndoor: z.boolean().default(false),
  isActive: z.boolean().default(true),
});

export const createClassGroupScheduleSchema = z.object({
  weekday: weekdaySchema,
  startMinute: z.coerce.number().int().min(0).max(1439),
  endMinute: z.coerce.number().int().min(1).max(1440),
  courtId: z.string().cuid().optional(),
  startsOn: z.string().optional(),
  endsOn: z.string().optional(),
  notes: z.string().max(500).optional(),
});

export const createClassGroupSchema = z.object({
  name: z.string().min(2).max(120),
  description: z.string().max(2000).optional(),
  teacherName: z.string().max(120).optional(),
  level: z.string().max(120).optional(),
  maxParticipants: z.coerce.number().int().positive().optional(),
  priceCents: z.coerce.number().int().nonnegative().optional(),
  currency: z.string().min(3).max(3).default("EUR"),
  isActive: z.boolean().default(true),
  schedules: z.array(createClassGroupScheduleSchema).default([]),
});

export const createReservationSchema = z
  .object({
    title: z.string().min(2).max(160),
    courtId: z.string().cuid(),
    classGroupId: z.string().cuid().optional(),
    type: reservationTypeSchema.default("PLAY"),
    startsAt: z.string().min(1),
    endsAt: z.string().min(1),
    customerName: z.string().max(120).optional(),
    customerEmail: z.email().optional().or(z.literal("")),
    customerPhone: z.string().max(40).optional(),
    priceCents: z.coerce.number().int().nonnegative().optional(),
    currency: z.string().min(3).max(3).default("EUR"),
    notes: z.string().max(1000).optional(),
  })
  .refine((values) => new Date(values.endsAt) > new Date(values.startsAt), {
    path: ["endsAt"],
    message: "La fecha de fin debe ser posterior a la de inicio.",
  });

export type CreateCourtInput = z.infer<typeof createCourtSchema>;
export type CreateClassGroupInput = z.infer<typeof createClassGroupSchema>;
export type CreateReservationInput = z.infer<typeof createReservationSchema>;
