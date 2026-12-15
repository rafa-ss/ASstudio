import { useCallback, useEffect, useState } from "react";
import { Images, Palette, Save, Settings2, Trash2 } from "lucide-react";
import { apiGet, apiRequest } from "../../services/api";
import type { BusinessHour } from "../../types/domain";
import { Button } from "../../components/ui/Button";
import { useToast } from "../../components/admin/Toast";
import { formatDateTime } from "../../lib/format";
import { refreshPublicSettings } from "../../hooks/usePublicSettings";
import { BrandGallerySettings } from "../../components/admin/BrandGallerySettings";
import { ThemeSettings } from "../../components/admin/ThemeSettings";
import { applyTheme, themeFromSettings, themeToSettings, type ThemeScope } from "../../theme/theme";
import { useAuth } from "../../contexts/AuthContext";

interface BlockedPeriod {
  id: number;
  startAt: string;
  endAt: string;
  reason: string | null;
}

type SettingsTab = "general" | "gallery" | "theme";

const weekdayNames: Record<number, string> = {
  0: "Domingo",
  1: "Segunda-feira",
  2: "Terça-feira",
  3: "Quarta-feira",
  4: "Quinta-feira",
  5: "Sexta-feira",
  6: "Sábado",
};

const tabs: Array<{ id: SettingsTab; label: string; icon: typeof Settings2 }> = [
  { id: "general", label: "Configurações gerais", icon: Settings2 },
  { id: "gallery", label: "Galerias", icon: Images },
  { id: "theme", label: "Tema e cores", icon: Palette },
];

const generalKeys = [
  "business_name",
  "business_tagline",
  "whatsapp_number",
  "instagram_url",
  "phone",
  "address",
  "slot_interval_minutes",
  "min_advance_minutes",
  "max_advance_days",
  "booking_confirmation_mode",
  "booking_instructions",
];

export function SettingsPage() {
  const [activeTab, setActiveTab] = useState<SettingsTab>("general");
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [hours, setHours] = useState<BusinessHour[]>([]);
  const [blocked, setBlocked] = useState<BlockedPeriod[]>([]);
  const [saving, setSaving] = useState(false);
  const { notify } = useToast();
  const { updateAdminTheme } = useAuth();

  const load = useCallback(async () => {
    const [settingsData, blockedData] = await Promise.all([
      apiGet<{ settings: Record<string, string>; hours: BusinessHour[] }>("/admin/settings"),
      apiGet<{ periods: BlockedPeriod[] }>("/admin/blocked-periods"),
    ]);
    setSettings(settingsData.settings);
    setHours(settingsData.hours);
    setBlocked(blockedData.periods);
  }, []);

  useEffect(() => {
    void load().catch((error) => notify(error.message, "error"));
  }, [load, notify]);

  async function saveGeneralSettings() {
    setSaving(true);
    try {
      const payload = Object.fromEntries(generalKeys.map((key) => [key, settings[key] ?? ""]));
      await apiRequest("/admin/settings", { method: "PUT", body: { settings: payload } });
      await refreshPublicSettings().catch(() => undefined);
      notify("Configurações gerais salvas.");
    } catch (error) {
      notify(error instanceof Error ? error.message : "Erro ao salvar configurações.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function saveTheme(scope: ThemeScope) {
    setSaving(true);
    try {
      const theme = themeFromSettings(settings, scope);
      const payload = themeToSettings(theme, scope);
      await apiRequest("/admin/settings", { method: "PUT", body: { settings: payload } });

      if (scope === "public") {
        await refreshPublicSettings().catch(() => undefined);
        notify("Tema do site público salvo.");
      } else {
        applyTheme(theme, "admin");
        updateAdminTheme(theme);
        notify("Tema do painel salvo.");
      }
    } catch (error) {
      notify(error instanceof Error ? error.message : "Erro ao salvar o tema.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function saveHours() {
    setSaving(true);
    try {
      await apiRequest("/admin/hours", {
        method: "PUT",
        body: {
          hours: hours.map((hour) => ({
            weekday: hour.weekday,
            isOpen: hour.isOpen,
            opensAt: hour.opensAt,
            closesAt: hour.closesAt,
            breakStart: hour.breakStart || null,
            breakEnd: hour.breakEnd || null,
          })),
        },
      });
      notify("Horários de funcionamento salvos.");
    } catch (error) {
      notify(error instanceof Error ? error.message : "Erro ao salvar horários.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function removeBlock(id: number) {
    if (!window.confirm("Remover este bloqueio?")) return;
    try {
      await apiRequest(`/admin/blocked-periods/${id}`, { method: "DELETE" });
      notify("Bloqueio removido.");
      await load();
    } catch (error) {
      notify(error instanceof Error ? error.message : "Erro ao remover bloqueio.", "error");
    }
  }

  function updateHour(weekday: number, patch: Partial<BusinessHour>) {
    setHours((current) => current.map((hour) => (hour.weekday === weekday ? { ...hour, ...patch } : hour)));
  }

  const orderedHours = [...hours].sort((a, b) => ((a.weekday + 6) % 7) - ((b.weekday + 6) % 7));

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[0.62rem] font-semibold uppercase tracking-luxe text-cream">Administração</p>
        <h1 className="mt-2 font-display text-4xl text-bone">Configurações</h1>
        <p className="mt-2 text-sm text-mist">Organize os dados, a galeria e a aparência por área.</p>
      </div>

      <div className="flex gap-2 overflow-x-auto border-b border-white/10" role="tablist" aria-label="Seções das configurações">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-[0.65rem] font-semibold uppercase tracking-luxe transition-colors ${
                active ? "border-cream text-cream" : "border-transparent text-mist hover:text-bone"
              }`}
            >
              <Icon className="h-4 w-4" /> {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === "general" && (
        <div className="space-y-8">
          <BrandGallerySettings section="general" settings={settings} onSettingsChange={setSettings} />

          <section className="border border-white/[0.08] bg-ink-900 p-6">
            <h2 className="font-display text-2xl text-bone">Informações e agendamento</h2>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {[
                { key: "business_name", label: "Nome da barbearia" },
                { key: "business_tagline", label: "Assinatura" },
                { key: "whatsapp_number", label: "WhatsApp (somente números com DDI/DDD)" },
                { key: "instagram_url", label: "Instagram (URL)" },
                { key: "phone", label: "Telefone" },
                { key: "address", label: "Endereço" },
                { key: "slot_interval_minutes", label: "Intervalo da grade (minutos)" },
                { key: "min_advance_minutes", label: "Antecedência mínima (minutos)" },
                { key: "max_advance_days", label: "Limite futuro (dias)" },
                { key: "booking_confirmation_mode", label: "Confirmação (manual/automatica)" },
              ].map((field) => (
                <label key={field.key} className="block">
                  <span className="text-[0.6rem] uppercase tracking-luxe text-mist">{field.label}</span>
                  <input value={settings[field.key] ?? ""} onChange={(event) => setSettings({ ...settings, [field.key]: event.target.value })} className="mt-2 w-full border border-white/15 bg-ink px-3 py-2.5 text-sm text-bone" />
                </label>
              ))}
              <label className="block md:col-span-2">
                <span className="text-[0.6rem] uppercase tracking-luxe text-mist">Orientações após o agendamento</span>
                <textarea value={settings.booking_instructions ?? ""} onChange={(event) => setSettings({ ...settings, booking_instructions: event.target.value })} rows={3} className="mt-2 w-full border border-white/15 bg-ink px-3 py-2.5 text-sm text-bone" />
              </label>
            </div>
            <Button className="mt-6" disabled={saving} onClick={saveGeneralSettings}><Save className="h-4 w-4" /> Salvar configurações gerais</Button>
          </section>

          <section className="border border-white/[0.08] bg-ink-900 p-6">
            <h2 className="font-display text-2xl text-bone">Funcionamento e pausas</h2>
            <div className="mt-6 space-y-3">
              {orderedHours.map((hour) => (
                <div key={hour.weekday} className="grid items-center gap-3 border-b border-white/[0.06] pb-3 md:grid-cols-[150px_90px_1fr_1fr_1fr_1fr]">
                  <label className="flex items-center gap-2 text-sm text-bone">
                    <input type="checkbox" checked={hour.isOpen} onChange={(event) => updateHour(hour.weekday, { isOpen: event.target.checked })} />
                    {weekdayNames[hour.weekday]}
                  </label>
                  <span className="text-xs text-mist">{hour.isOpen ? "Aberto" : "Fechado"}</span>
                  <input type="time" value={hour.opensAt} onChange={(event) => updateHour(hour.weekday, { opensAt: event.target.value })} className="border border-white/15 bg-ink px-2 py-2 text-sm text-bone" aria-label={`Abertura ${weekdayNames[hour.weekday]}`} />
                  <input type="time" value={hour.closesAt} onChange={(event) => updateHour(hour.weekday, { closesAt: event.target.value })} className="border border-white/15 bg-ink px-2 py-2 text-sm text-bone" aria-label={`Fechamento ${weekdayNames[hour.weekday]}`} />
                  <input type="time" value={hour.breakStart ?? ""} onChange={(event) => updateHour(hour.weekday, { breakStart: event.target.value || null })} className="border border-white/15 bg-ink px-2 py-2 text-sm text-bone" aria-label={`Início da pausa ${weekdayNames[hour.weekday]}`} />
                  <input type="time" value={hour.breakEnd ?? ""} onChange={(event) => updateHour(hour.weekday, { breakEnd: event.target.value || null })} className="border border-white/15 bg-ink px-2 py-2 text-sm text-bone" aria-label={`Fim da pausa ${weekdayNames[hour.weekday]}`} />
                </div>
              ))}
              <p className="text-xs text-mist">Colunas: abertura, fechamento, início da pausa e fim da pausa.</p>
            </div>
            <Button className="mt-6" disabled={saving} onClick={saveHours}><Save className="h-4 w-4" /> Salvar horários</Button>
          </section>

          <section className="border border-white/[0.08] bg-ink-900 p-6">
            <h2 className="font-display text-2xl text-bone">Bloqueios e folgas</h2>
            <p className="mt-2 text-sm text-mist">Crie bloqueios pela Agenda. Aqui você pode consultá-los e removê-los.</p>
            <div className="mt-5 divide-y divide-white/[0.06] border border-white/[0.08]">
              {blocked.map((period) => (
                <div key={period.id} className="flex items-center justify-between gap-4 p-4">
                  <div>
                    <p className="text-sm text-bone">{period.reason || "Bloqueio sem motivo informado"}</p>
                    <p className="mt-1 text-xs text-mist">{formatDateTime(period.startAt)} — {formatDateTime(period.endAt)}</p>
                  </div>
                  <button type="button" onClick={() => removeBlock(period.id)} className="text-mist hover:text-red-200" aria-label="Remover bloqueio">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
              {!blocked.length && <p className="p-6 text-center text-sm text-mist">Nenhum bloqueio cadastrado.</p>}
            </div>
          </section>
        </div>
      )}

      {activeTab === "gallery" && (
        <BrandGallerySettings section="gallery" settings={settings} onSettingsChange={setSettings} />
      )}

      {activeTab === "theme" && (
        <div className="space-y-8">
          <ThemeSettings
            scope="public"
            settings={settings}
            onSettingsChange={setSettings}
            onSave={saveTheme}
            saving={saving}
          />
          <ThemeSettings
            scope="admin"
            settings={settings}
            onSettingsChange={setSettings}
            onSave={saveTheme}
            saving={saving}
          />
        </div>
      )}
    </div>
  );
}
