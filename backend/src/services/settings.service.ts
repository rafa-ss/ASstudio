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

const DEFAULT_THEME = {
  preset: "as-studio",
  background: "#090909",
  surface: "#0D0D0D",
  text: "#F7F1E7",
  muted: "#B6AA9B",
  accent: "#D4BEA2",
  fontStyle: "classic",
};

function themeColor(value: string | undefined, fallback: string) {
  return value && /^#[0-9a-fA-F]{6}$/.test(value) ? value : fallback;
}

function publicTheme(settings: SettingsMap) {
  const fontStyle = ["classic", "modern", "editorial", "soft", "system"].includes(settings.theme_font_style)
    ? settings.theme_font_style
    : DEFAULT_THEME.fontStyle;
  const presets = ["as-studio", "graphite", "wine", "light", "custom"];

  return {
    preset: presets.includes(settings.theme_preset) ? settings.theme_preset : DEFAULT_THEME.preset,
    background: themeColor(settings.theme_background, DEFAULT_THEME.background),
    surface: themeColor(settings.theme_surface, DEFAULT_THEME.surface),
    text: themeColor(settings.theme_text, DEFAULT_THEME.text),
    muted: themeColor(settings.theme_muted, DEFAULT_THEME.muted),
    accent: themeColor(settings.theme_accent, DEFAULT_THEME.accent),
    fontStyle,
  };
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
    theme: publicTheme(settings),
  };
}
