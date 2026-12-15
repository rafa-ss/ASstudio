export interface Theme {
  preset: string;
  background: string;
  surface: string;
  text: string;
  muted: string;
  accent: string;
  accentText: string;
  fontStyle: string;
}

export interface ThemePreset {
  id: string;
  name: string;
  background: string;
  surface: string;
  text: string;
  muted: string;
  accent: string;
  fontStyle: string;
}

export const FONT_OPTIONS = [
  {
    id: "classic",
    label: "Clássica — Cormorant + Inter",
    display: '"Cormorant Garamond", Georgia, serif',
    body: 'Inter, "Helvetica Neue", Arial, sans-serif',
    google: "Cormorant+Garamond:wght@400;500;600;700&family=Inter:wght@400;500;600;700",
  },
  {
    id: "modern",
    label: "Moderna — Montserrat + Inter",
    display: "Montserrat, Arial, sans-serif",
    body: 'Inter, "Helvetica Neue", Arial, sans-serif',
    google: "Montserrat:wght@400;500;600;700&family=Inter:wght@400;500;600;700",
  },
  {
    id: "editorial",
    label: "Editorial — Playfair + Source Sans",
    display: '"Playfair Display", Georgia, serif',
    body: '"Source Sans 3", Arial, sans-serif',
    google: "Playfair+Display:wght@400;500;600;700&family=Source+Sans+3:wght@400;500;600;700",
  },
  {
    id: "soft",
    label: "Suave — Lora + Nunito Sans",
    display: "Lora, Georgia, serif",
    body: '"Nunito Sans", Arial, sans-serif',
    google: "Lora:wght@400;500;600;700&family=Nunito+Sans:wght@400;500;600;700",
  },
  {
    id: "system",
    label: "Sistema — Georgia + Arial",
    display: "Georgia, serif",
    body: 'Arial, "Helvetica Neue", sans-serif',
    google: "",
  },
];

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: "as-studio",
    name: "AS Studio",
    background: "#090909",
    surface: "#0D0D0D",
    text: "#F7F1E7",
    muted: "#B6AA9B",
    accent: "#D4BEA2",
    fontStyle: "classic",
  },
  {
    id: "graphite",
    name: "Grafite",
    background: "#111315",
    surface: "#191C1F",
    text: "#ECEFF1",
    muted: "#9AA3A8",
    accent: "#C7A56B",
    fontStyle: "modern",
  },
  {
    id: "wine",
    name: "Vinho",
    background: "#120B0D",
    surface: "#1B1013",
    text: "#F4E9EC",
    muted: "#B8A2AA",
    accent: "#C68F9D",
    fontStyle: "editorial",
  },
  {
    id: "light",
    name: "Claro",
    background: "#F4F0E8",
    surface: "#FFFFFF",
    text: "#1B1814",
    muted: "#6B6258",
    accent: "#8C6A45",
    fontStyle: "soft",
  },
];

export const DEFAULT_THEME: Theme = {
  preset: "as-studio",
  ...THEME_PRESETS[0],
  accentText: "#090909",
};

function validHex(value: string) {
  return /^#[0-9a-fA-F]{6}$/.test(value);
}

function hexToRgb(hex: string) {
  const safe = validHex(hex) ? hex : "#000000";
  return {
    r: Number.parseInt(safe.slice(1, 3), 16),
    g: Number.parseInt(safe.slice(3, 5), 16),
    b: Number.parseInt(safe.slice(5, 7), 16),
  };
}

function rgbString(hex: string) {
  const { r, g, b } = hexToRgb(hex);
  return `${r} ${g} ${b}`;
}

function mix(from: string, to: string, amount: number) {
  const a = hexToRgb(from);
  const b = hexToRgb(to);
  const channel = (x: number, y: number) => Math.round(x + (y - x) * amount);
  return `#${[channel(a.r, b.r), channel(a.g, b.g), channel(a.b, b.b)]
    .map((value) => value.toString(16).padStart(2, "0"))
    .join("")}`;
}

function luminance(hex: string) {
  const { r, g, b } = hexToRgb(hex);
  const channel = (value: number) => {
    const normalized = value / 255;
    return normalized <= 0.03928 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export function contrastRatio(first: string, second: string) {
  const a = luminance(first);
  const b = luminance(second);
  const lighter = Math.max(a, b);
  const darker = Math.min(a, b);
  return (lighter + 0.05) / (darker + 0.05);
}

export function contrastText(hex: string) {
  const dark = "#111111";
  const light = "#FFFFFF";
  return contrastRatio(hex, dark) >= contrastRatio(hex, light) ? dark : light;
}

export function fontOption(id: string) {
  return FONT_OPTIONS.find((option) => option.id === id) ?? FONT_OPTIONS[0];
}

export type ThemeScope = "public" | "admin";

const THEME_FIELDS = {
  preset: "preset",
  background: "background",
  surface: "surface",
  text: "text",
  muted: "muted",
  accent: "accent",
  fontStyle: "font_style",
} as const;

type ThemeField = keyof typeof THEME_FIELDS;
type ThemeValues = Partial<Record<ThemeField, unknown>>;

function normalizeTheme(values: ThemeValues): Theme {
  const read = (field: ThemeField, fallback: string) => {
    const value = values[field];
    return typeof value === "string" && value ? value : fallback;
  };

  const backgroundValue = read("background", DEFAULT_THEME.background);
  const surfaceValue = read("surface", DEFAULT_THEME.surface);
  const textValue = read("text", DEFAULT_THEME.text);
  const mutedValue = read("muted", DEFAULT_THEME.muted);
  const accentValue = read("accent", DEFAULT_THEME.accent);
  const fontStyle = read("fontStyle", DEFAULT_THEME.fontStyle);
  const accent = validHex(accentValue) ? accentValue : DEFAULT_THEME.accent;

  return {
    preset: read("preset", DEFAULT_THEME.preset),
    background: validHex(backgroundValue) ? backgroundValue : DEFAULT_THEME.background,
    surface: validHex(surfaceValue) ? surfaceValue : DEFAULT_THEME.surface,
    text: validHex(textValue) ? textValue : DEFAULT_THEME.text,
    muted: validHex(mutedValue) ? mutedValue : DEFAULT_THEME.muted,
    accent,
    fontStyle: FONT_OPTIONS.some((option) => option.id === fontStyle) ? fontStyle : DEFAULT_THEME.fontStyle,
    accentText: contrastText(accent),
  };
}

export function themeFromSettings(
  settings: Record<string, unknown>,
  scope: ThemeScope = "public",
): Theme {
  const nested = scope === "public" && settings.theme && typeof settings.theme === "object"
    ? (settings.theme as ThemeValues)
    : null;

  const read = (field: ThemeField, fallback: string) => {
    const suffix = THEME_FIELDS[field];
    const scopedValue = settings[`${scope}_theme_${suffix}`];
    if (typeof scopedValue === "string" && scopedValue) return scopedValue;

    const nestedValue = nested?.[field];
    if (typeof nestedValue === "string" && nestedValue) return nestedValue;

    // As chaves antigas viram o ponto de partida dos dois temas, sem perder o visual já salvo.
    const legacyValue = settings[`theme_${suffix}`];
    if (typeof legacyValue === "string" && legacyValue) return legacyValue;

    return fallback;
  };

  return normalizeTheme({
    preset: read("preset", DEFAULT_THEME.preset),
    background: read("background", DEFAULT_THEME.background),
    surface: read("surface", DEFAULT_THEME.surface),
    text: read("text", DEFAULT_THEME.text),
    muted: read("muted", DEFAULT_THEME.muted),
    accent: read("accent", DEFAULT_THEME.accent),
    fontStyle: read("fontStyle", DEFAULT_THEME.fontStyle),
  });
}

export function themeToSettings(theme: Theme, scope: ThemeScope = "public"): Record<string, string> {
  const prefix = `${scope}_theme_`;
  return {
    [`${prefix}preset`]: theme.preset,
    [`${prefix}background`]: theme.background,
    [`${prefix}surface`]: theme.surface,
    [`${prefix}text`]: theme.text,
    [`${prefix}muted`]: theme.muted,
    [`${prefix}accent`]: theme.accent,
    [`${prefix}font_style`]: theme.fontStyle,
  };
}

export function applyTheme(theme: Theme, scope: ThemeScope = "public") {
  const root = document.documentElement;
  const light = luminance(theme.background) > 0.6;
  const shadeTarget = light ? "#000000" : "#FFFFFF";

  const ink950 = light ? mix(theme.background, "#000000", 0.08) : mix(theme.background, "#000000", 0.45);
  const ink800 = mix(theme.surface, shadeTarget, 0.06);
  const ink700 = mix(theme.surface, shadeTarget, 0.12);
  const ink600 = mix(theme.surface, shadeTarget, 0.2);
  const creamLight = mix(theme.accent, "#FFFFFF", 0.35);
  const creamDark = mix(theme.accent, "#000000", 0.3);

  const variables: Record<string, string> = {
    "--theme-ink": rgbString(theme.background),
    "--theme-ink-950": rgbString(ink950),
    "--theme-ink-900": rgbString(theme.surface),
    "--theme-ink-800": rgbString(ink800),
    "--theme-ink-700": rgbString(ink700),
    "--theme-ink-600": rgbString(ink600),
    "--theme-bone": rgbString(theme.text),
    "--theme-mist": rgbString(theme.muted),
    "--theme-cream": rgbString(theme.accent),
    "--theme-cream-light": rgbString(creamLight),
    "--theme-cream-dark": rgbString(creamDark),
    "--theme-on-accent": rgbString(theme.accentText),
    "--theme-font-display": fontOption(theme.fontStyle).display,
    "--theme-font-body": fontOption(theme.fontStyle).body,
    "--cream": theme.accent,
    "--ink": theme.background,
  };

  Object.entries(variables).forEach(([key, value]) => root.style.setProperty(key, value));
  root.style.colorScheme = light ? "light" : "dark";

  const font = fontOption(theme.fontStyle);
  const linkId = "as-theme-fonts";
  const current = document.getElementById(linkId) as HTMLLinkElement | null;
  if (font.google) {
    const href = `https://fonts.googleapis.com/css2?family=${font.google}&display=swap`;
    if (current) {
      if (current.href !== href) current.href = href;
    } else {
      const link = document.createElement("link");
      link.id = linkId;
      link.rel = "stylesheet";
      link.href = href;
      document.head.appendChild(link);
    }
  } else {
    current?.remove();
  }

  try {
    localStorage.setItem(`as-theme-${scope}`, JSON.stringify(theme));
  } catch {
    // Armazenamento local indisponível não impede o tema de funcionar.
  }
}

export function readCachedTheme(scope: ThemeScope = "public"): Theme {
  try {
    const raw = localStorage.getItem(`as-theme-${scope}`) ?? localStorage.getItem("as-theme");
    if (!raw) return DEFAULT_THEME;
    return normalizeTheme(JSON.parse(raw) as ThemeValues);
  } catch {
    return DEFAULT_THEME;
  }
}
