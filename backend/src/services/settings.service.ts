import { prisma } from "../lib/prisma";

export type SettingsMap = Record<string, string>;

export async function getSettings(): Promise<SettingsMap> {
  const rows = await prisma.businessSetting.findMany();
  return Object.fromEntries(rows.map((row) => [row.key, row.value]));
}

export function settingNumber(settings: SettingsMap, key: string, fallback: number) {
  const parsed = Number(settings[key]);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export async function getBusinessHours() {
  return prisma.businessHour.findMany({ orderBy: { weekday: "asc" } });
}

export function publicSettings(settings: SettingsMap) {
  return {
    name: settings.business_name || "AS Studio",
    tagline: settings.business_tagline || "Barbearia",
    whatsappNumber: settings.whatsapp_number || "",
    instagramUrl: settings.instagram_url || "",
    phone: settings.phone || "",
    address: settings.address || "",
    timezone: settings.timezone || "America/Belem",
    bookingInstructions: settings.booking_instructions || "",
    confirmationMode: settings.booking_confirmation_mode || "manual",
    logoUrl: settings.logo_url || "",
  };
}
