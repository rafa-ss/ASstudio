import type { Request, Response } from "express";
import { prisma } from "../lib/prisma";
import { asyncHandler } from "../lib/async-handler";
import { badRequest, notFound } from "../lib/http-error";
import { getBusinessHours, getSettings } from "../services/settings.service";
import { removeUploadedImageIfUnused } from "../services/media.service";

const THEME_PREFIXES = ["theme", "public_theme", "admin_theme"];
const THEME_COLOR_KEYS = new Set(
  THEME_PREFIXES.flatMap((prefix) =>
    ["background", "surface", "text", "muted", "accent"].map((key) => `${prefix}_${key}`),
  ),
);
const THEME_PRESET_KEYS = new Set(THEME_PREFIXES.map((prefix) => `${prefix}_preset`));
const THEME_FONT_KEYS = new Set(THEME_PREFIXES.map((prefix) => `${prefix}_font_style`));
const THEME_PRESETS = new Set(["as-studio", "graphite", "wine", "light", "custom"]);
const THEME_FONTS = new Set(["classic", "modern", "editorial", "soft", "system"]);

const EDITABLE_SETTINGS = new Set([
  "business_name",
  "business_tagline",
  "whatsapp_number",
  "instagram_url",
  "phone",
  "address",
  "booking_instructions",
  "booking_confirmation_mode",
  "slot_interval_minutes",
  "min_advance_minutes",
  "max_advance_days",
  "logo_url",
  ...THEME_COLOR_KEYS,
  ...THEME_PRESET_KEYS,
  ...THEME_FONT_KEYS,
]);

function isValidThemeEntry(key: string, value: string) {
  if (THEME_COLOR_KEYS.has(key)) return /^#[0-9a-fA-F]{6}$/.test(value);
  if (THEME_PRESET_KEYS.has(key)) return THEME_PRESETS.has(value);
  if (THEME_FONT_KEYS.has(key)) return THEME_FONTS.has(value);
  return true;
}

function isSafeImageUrl(value: string) {
  return value === "" || value.startsWith("/uploads/") || value.startsWith("/images/") || value.startsWith("https://");
}

export const getSettingsAdmin = asyncHandler(async (_request: Request, response: Response) => {
  const [settings, hours] = await Promise.all([getSettings(), getBusinessHours()]);
  response.json({ settings, hours });
});

export const updateSettings = asyncHandler(async (request: Request, response: Response) => {
  const input = request.body.settings as Record<string, string>;
  const entries = Object.entries(input).filter(([key]) => EDITABLE_SETTINGS.has(key));
  if (!entries.length) throw badRequest("Nenhuma configuração válida enviada.");
  if (entries.some(([key, value]) => key === "logo_url" && !isSafeImageUrl(value))) {
    throw badRequest("A logo deve ser um upload do painel ou uma URL HTTPS válida.");
  }
  if (entries.some(([key, value]) => !isValidThemeEntry(key, value))) {
    throw badRequest("Revise as cores, o preset e a fonte do tema.");
  }

  const previousLogo = await prisma.businessSetting.findUnique({ where: { key: "logo_url" } });

  await prisma.$transaction(
    entries.map(([key, value]) =>
      prisma.businessSetting.upsert({
        where: { key },
        update: { value },
        create: { key, value },
      }),
    ),
  );

  const settings = await getSettings();
  if (previousLogo?.value && previousLogo.value !== settings.logo_url) {
    await removeUploadedImageIfUnused(previousLogo.value);
  }

  response.json({ settings });
});

export const updateHours = asyncHandler(async (request: Request, response: Response) => {
  const hours = request.body.hours as Array<{
    weekday: number;
    isOpen: boolean;
    opensAt: string;
    closesAt: string;
    breakStart: string | null;
    breakEnd: string | null;
  }>;

  for (const hour of hours) {
    if (hour.opensAt >= hour.closesAt) {
      throw badRequest(`Horário de abertura deve ser anterior ao fechamento (dia ${hour.weekday}).`);
    }
    if ((hour.breakStart && !hour.breakEnd) || (!hour.breakStart && hour.breakEnd)) {
      throw badRequest("Informe início e fim da pausa.");
    }
    if (hour.breakStart && hour.breakEnd) {
      if (hour.breakStart >= hour.breakEnd) {
        throw badRequest("O início da pausa deve ser antes do fim.");
      }
      if (hour.breakStart < hour.opensAt || hour.breakEnd > hour.closesAt) {
        throw badRequest("A pausa deve ficar dentro do horário de funcionamento.");
      }
    }
  }

  await prisma.$transaction(
    hours.map((hour) =>
      prisma.businessHour.upsert({
        where: { weekday: hour.weekday },
        update: hour,
        create: hour,
      }),
    ),
  );

  response.json({ hours: await getBusinessHours() });
});

export const listBlockedPeriods = asyncHandler(async (_request: Request, response: Response) => {
  const periods = await prisma.blockedPeriod.findMany({ orderBy: { startAt: "desc" } });
  response.json({ periods });
});

export const createBlockedPeriod = asyncHandler(async (request: Request, response: Response) => {
  const startAt = new Date(request.body.startAt);
  const endAt = new Date(request.body.endAt);
  if (endAt <= startAt) throw badRequest("O fim do bloqueio deve ser posterior ao início.");

  const period = await prisma.blockedPeriod.create({
    data: { startAt, endAt, reason: request.body.reason?.trim() || null },
  });
  response.status(201).json({ period });
});

export const deleteBlockedPeriod = asyncHandler(async (request: Request, response: Response) => {
  const id = Number(request.params.id);
  const period = await prisma.blockedPeriod.findUnique({ where: { id } });
  if (!period) throw notFound("Bloqueio não encontrado.");
  await prisma.blockedPeriod.delete({ where: { id } });
  response.status(204).end();
});
