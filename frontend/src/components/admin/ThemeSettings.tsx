import { useState } from "react";
import { Check, Eye, RotateCcw, Save } from "lucide-react";
import { Button } from "../ui/Button";
import {
  DEFAULT_THEME,
  FONT_OPTIONS,
  THEME_PRESETS,
  applyTheme,
  contrastRatio,
  contrastText,
  fontOption,
  themeFromSettings,
  themeToSettings,
  type Theme,
  type ThemeScope,
} from "../../theme/theme";

interface ThemeSettingsProps {
  scope: ThemeScope;
  settings: Record<string, string>;
  onSettingsChange: (settings: Record<string, string>) => void;
  onSave: (scope: ThemeScope) => void;
  saving: boolean;
}

function ColorField({
  label,
  hint,
  value,
  onChange,
}: {
  label: string;
  hint: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const [draft, setDraft] = useState(value);
  const [previousValue, setPreviousValue] = useState(value);

  if (value !== previousValue) {
    setPreviousValue(value);
    setDraft(value);
  }

  function update(next: string) {
    setDraft(next);
    if (/^#[0-9a-fA-F]{6}$/.test(next)) onChange(next.toUpperCase());
  }

  return (
    <label className="block border border-white/[0.08] bg-ink p-4">
      <span className="text-xs font-medium text-bone">{label}</span>
      <span className="mt-1 block text-[0.68rem] leading-relaxed text-mist">{hint}</span>
      <span className="mt-3 flex items-center gap-2">
        <input
          type="color"
          value={value}
          onChange={(event) => update(event.target.value)}
          className="h-10 w-12 cursor-pointer border border-white/15 bg-transparent p-1"
          aria-label={`Escolher ${label.toLowerCase()}`}
        />
        <input
          value={draft}
          onChange={(event) => update(event.target.value)}
          onBlur={() => setDraft(value)}
          maxLength={7}
          spellCheck={false}
          className="w-full border border-white/15 bg-ink-900 px-3 py-2 font-mono text-sm uppercase text-bone"
          aria-label={`Código da cor ${label.toLowerCase()}`}
        />
      </span>
    </label>
  );
}

function ContrastLine({ label, ratio }: { label: string; ratio: number }) {
  const good = ratio >= 4.5;
  return (
    <span className={good ? "text-emerald-300" : "text-amber-300"}>
      {label}: {ratio.toFixed(1)}:1 {good ? "· adequado" : "· aumente o contraste"}
    </span>
  );
}

export function ThemeSettings({ scope, settings, onSettingsChange, onSave, saving }: ThemeSettingsProps) {
  const theme = themeFromSettings(settings, scope);
  const selectedFont = fontOption(theme.fontStyle);
  const isPublic = scope === "public";

  function commit(next: Theme) {
    const normalized = { ...next, accentText: contrastText(next.accent) };
    if (!isPublic) applyTheme(normalized, "admin");
    onSettingsChange({ ...settings, ...themeToSettings(normalized, scope) });
  }

  function update(patch: Partial<Theme>) {
    commit({ ...theme, ...patch, preset: "custom" });
  }

  function applyPreset(presetId: string) {
    const preset = THEME_PRESETS.find((item) => item.id === presetId);
    if (!preset) return;
    commit({ ...theme, ...preset, preset: preset.id, accentText: contrastText(preset.accent) });
  }

  return (
    <section className="border border-white/[0.08] bg-ink-900 p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[0.6rem] font-semibold uppercase tracking-luxe text-cream">
            {isPublic ? "Site público" : "Painel administrativo"}
          </p>
          <h2 className="mt-2 font-display text-2xl text-bone">
            {isPublic ? "Tema do site público" : "Tema do painel"}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-mist">
            {isPublic
              ? "Cores e fontes vistas pelos clientes. A pré-visualização não altera o painel."
              : "Cores e fontes usadas somente no painel. As mudanças aparecem como pré-visualização."}
          </p>
        </div>
        <Button variant="ghost" onClick={() => commit({ ...DEFAULT_THEME })}>
          <RotateCcw className="h-4 w-4" /> Restaurar padrão
        </Button>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {THEME_PRESETS.map((preset) => {
          const active = theme.preset === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset.id)}
              className={`border p-4 text-left transition-colors ${
                active ? "border-cream bg-cream/10" : "border-white/[0.08] bg-ink hover:border-cream/40"
              }`}
            >
              <span className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-bone">{preset.name}</span>
                {active && <Check className="h-4 w-4 text-cream" />}
              </span>
              <span className="mt-3 flex gap-1.5">
                {[preset.background, preset.surface, preset.text, preset.accent].map((color) => (
                  <span
                    key={color}
                    className="h-6 flex-1 border border-white/15"
                    style={{ backgroundColor: color }}
                    aria-hidden="true"
                  />
                ))}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        <ColorField label="Fundo" hint="Cor principal das páginas." value={theme.background} onChange={(value) => update({ background: value })} />
        <ColorField label="Superfície" hint="Cartões, painéis e seções." value={theme.surface} onChange={(value) => update({ surface: value })} />
        <ColorField label="Texto principal" hint="Títulos e informações importantes." value={theme.text} onChange={(value) => update({ text: value })} />
        <ColorField label="Texto secundário" hint="Descrições e informações de apoio." value={theme.muted} onChange={(value) => update({ muted: value })} />
        <ColorField label="Destaque" hint="Botões, links e detalhes." value={theme.accent} onChange={(value) => update({ accent: value })} />
        <label className="block border border-white/[0.08] bg-ink p-4">
          <span className="text-xs font-medium text-bone">Fonte</span>
          <span className="mt-1 block text-[0.68rem] leading-relaxed text-mist">Títulos e textos.</span>
          <select
            value={theme.fontStyle}
            onChange={(event) => update({ fontStyle: event.target.value })}
            className="mt-3 w-full border border-white/15 bg-ink-900 px-3 py-2.5 text-sm text-bone"
          >
            {FONT_OPTIONS.map((option) => (
              <option key={option.id} value={option.id}>{option.label}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
        <div
          className="border p-6"
          style={{
            backgroundColor: theme.background,
            borderColor: `${theme.accent}55`,
            color: theme.text,
            fontFamily: selectedFont.body,
          }}
        >
          <p className="text-[0.58rem] uppercase tracking-luxe" style={{ color: theme.accent }}>Pré-visualização</p>
          <h3 className="mt-3 text-3xl" style={{ fontFamily: selectedFont.display, color: theme.text }}>
            Seu estilo, sua identidade.
          </h3>
          <p className="mt-3 text-sm leading-relaxed" style={{ color: theme.muted }}>
            {isPublic ? "Uma experiência de barbearia com a cara da AS Studio." : "Uma leitura confortável para a rotina do painel."}
          </p>
          <span
            className="mt-5 inline-flex px-5 py-3 text-xs font-semibold uppercase tracking-wider"
            style={{ backgroundColor: theme.accent, color: contrastText(theme.accent) }}
          >
            {isPublic ? "Agendar horário" : "Ação do painel"}
          </span>
        </div>

        <div className="border border-white/[0.08] bg-ink p-5">
          <h3 className="text-sm font-medium text-bone">Leitura e contraste</h3>
          <p className="mt-2 text-xs leading-relaxed text-mist">O texto principal e o secundário devem ter contraste mínimo de 4,5:1.</p>
          <div className="mt-4 space-y-2 text-xs">
            <ContrastLine label="Texto principal" ratio={contrastRatio(theme.text, theme.background)} />
            <ContrastLine label="Texto secundário" ratio={contrastRatio(theme.muted, theme.background)} />
          </div>
          <p className="mt-4 text-xs leading-relaxed text-mist">
            {isPublic
              ? "Confira a pré-visualização e salve para publicar no site."
              : "A pré-visualização está aplicada no painel. Salve para manter."}
          </p>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <Button disabled={saving} onClick={() => onSave(scope)}>
          <Save className="h-4 w-4" /> {saving ? "Salvando..." : isPublic ? "Salvar tema público" : "Salvar tema do painel"}
        </Button>
        {!isPublic && (
          <Button
            variant="ghost"
            onClick={() => applyTheme({ ...theme, accentText: contrastText(theme.accent) }, "admin")}
          >
            <Eye className="h-4 w-4" /> Aplicar prévia no painel
          </Button>
        )}
      </div>
    </section>
  );
}
