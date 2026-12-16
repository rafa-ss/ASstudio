import { z } from "zod";

export const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida.");
export const timeSchema = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Horário inválido.");

export const loginSchema = z.object({
  email: z.string().email().max(190),
  password: z.string().min(1).max(200),
});

export const serviceSchema = z.object({
  name: z.string().min(2).max(120),
  description: z.string().min(5).max(2000),
  imageUrl: z.string().max(500).optional().nullable(),
  priceCents: z.coerce.number().int().min(0).max(1_000_000),
  durationMinutes: z.coerce.number().int().min(5).max(480),
  active: z.boolean().optional(),
  sortOrder: z.coerce.number().int().min(0).max(999).optional(),
});

export const postSchema = z.object({
  title: z.string().min(3).max(180),
  excerpt: z.string().max(500).optional().nullable(),
  content: z.string().min(10),
  coverImageUrl: z.string().max(500).optional().nullable(),
  status: z.enum(["DRAFT", "PUBLISHED"]).optional(),
  categoryId: z.coerce.number().int().positive().optional().nullable(),
  seoTitle: z.string().max(180).optional().nullable(),
  seoDescription: z.string().max(320).optional().nullable(),
});

export const categorySchema = z.object({
  name: z.string().min(2).max(100),
});

export const publicAppointmentSchema = z.object({
  serviceId: z.coerce.number().int().positive(),
  date: dateSchema,
  time: timeSchema,
  customerName: z.string().min(2).max(120),
  customerPhone: z.string().min(10).max(30),
  customerNotes: z.string().max(1000).optional(),
});

export const availabilityQuerySchema = z.object({
  serviceId: z.coerce.number().int().positive(),
  date: dateSchema,
});

export const statusSchema = z.object({
  status: z.enum(["PENDING", "CONFIRMED", "CANCELLED", "COMPLETED", "NO_SHOW"]),
  reason: z.string().max(500).optional(),
});

export const pushSubscriptionSchema = z.object({
  subscription: z.object({
    endpoint: z.string().url().max(2000),
    keys: z.object({
      p256dh: z.string().min(1).max(255),
      auth: z.string().min(1).max(255),
    }),
  }),
});

export const pushUnsubscribeSchema = z.object({
  endpoint: z.string().url().max(2000),
});

export const rescheduleSchema = z.object({
  date: dateSchema,
  time: timeSchema,
});

export const settingsSchema = z.object({
  settings: z.record(z.string(), z.string().max(5000)),
});

const imageUrlSchema = z.string().trim().min(1).max(500).refine(
  (value) => value.startsWith("/uploads/") || value.startsWith("/images/") || value.startsWith("https://"),
  "Informe uma imagem enviada pelo painel ou uma URL HTTPS válida.",
);

export const galleryImageSchema = z.object({
  url: imageUrlSchema,
  title: z.string().trim().max(120).nullable().optional(),
  alt: z.string().trim().min(2).max(255),
  category: z.string().trim().max(60).nullable().optional(),
  sortOrder: z.coerce.number().int().min(0).max(9999).optional(),
  active: z.boolean().optional(),
});

export const galleryReorderSchema = z.object({
  ids: z.array(z.coerce.number().int().positive()).min(1).max(200),
});

export const hoursSchema = z.object({
  hours: z.array(
    z.object({
      weekday: z.number().int().min(0).max(6),
      isOpen: z.boolean(),
      opensAt: timeSchema,
      closesAt: timeSchema,
      breakStart: timeSchema.nullable(),
      breakEnd: timeSchema.nullable(),
    }),
  ).length(7),
});

export const blockedPeriodSchema = z.object({
  startAt: z.string().datetime({ offset: true }),
  endAt: z.string().datetime({ offset: true }),
  reason: z.string().max(255).optional(),
});

export function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 180);
}
