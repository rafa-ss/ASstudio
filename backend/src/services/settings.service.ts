import { prisma } from "../lib/prisma";

export type SettingsMap = Record<string, string>;

const DEFAULT_THEME = {
  preset: "as-studio",
  background: "#090909",
  surface: "#0D0D0D",
  text: "#F7F1E7",
  muted: "#B6AA9B",
  accent: "#D4BEA2",
  fontStyle: "classic",
};

const PRESETS = ["as-studio", "graphite", "wine", "light", "custom"];
const FONT_STYLES = ["classic", "modern", "editorial", "soft", "system"];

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

function themeColor(value: string | undefined, fallback: string) {
  return value && /^#[0-9a-fA-F]{6}$/.test(value) ? value : fallback;
}

function themeValue(
  settings: SettingsMap,
  scope: "public" | "admin",
  key: "preset" | "background" | "surface" | "text" | "muted" | "accent" | "font_style",
  fallback: string,
) {
  return settings[`${scope}_theme_${key}`] || settings[`theme_${key}`] || fallback;
}

function scopedTheme(settings: SettingsMap, scope: "public" | "admin") {
  const preset = themeValue(settings, scope, "preset", DEFAULT_THEME.preset);
  const fontStyle = themeValue(settings, scope, "font_style", DEFAULT_THEME.fontStyle);

  return {
    preset: PRESETS.includes(preset) ? preset : DEFAULT_THEME.preset,
    background: themeColor(themeValue(settings, scope, "background", DEFAULT_THEME.background), DEFAULT_THEME.background),
    surface: themeColor(themeValue(settings, scope, "surface", DEFAULT_THEME.surface), DEFAULT_THEME.surface),
    text: themeColor(themeValue(settings, scope, "text", DEFAULT_THEME.text), DEFAULT_THEME.text),
    muted: themeColor(themeValue(settings, scope, "muted", DEFAULT_THEME.muted), DEFAULT_THEME.muted),
    accent: themeColor(themeValue(settings, scope, "accent", DEFAULT_THEME.accent), DEFAULT_THEME.accent),
    fontStyle: FONT_STYLES.includes(fontStyle) ? fontStyle : DEFAULT_THEME.fontStyle,
  };
}

export function publicTheme(settings: SettingsMap) {
  return scopedTheme(settings, "public");
}

export function adminTheme(settings: SettingsMap) {
  return scopedTheme(settings, "admin");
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
