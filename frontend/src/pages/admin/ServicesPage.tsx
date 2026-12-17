import { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { apiGet, apiRequest, formatMoney } from "../../services/api";
import type { Service } from "../../types/domain";
import { Modal } from "../../components/admin/Modal";
import { Button } from "../../components/ui/Button";
import { useToast } from "../../components/admin/Toast";

const emptyForm = { name: "", description: "", imageUrl: "", price: "", duration: "30", active: true, sortOrder: "0" };

export function ServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Service | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const { notify } = useToast();

  const load = useCallback(async () => {
    const data = await apiGet<{ services: Service[] }>("/admin/services");
    setServices(data.services);
  }, []);

  useEffect(() => {
    void load().catch((error) => notify(error.message, "error"));
  }, [load, notify]);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setOpen(true);
  }

  function openEdit(service: Service) {
    setEditing(service);
    setForm({
      name: service.name,
      description: service.description,
      imageUrl: service.imageUrl ?? "",
      price: (service.priceCents / 100).toFixed(2),
      duration: String(service.durationMinutes),
      active: service.active,
      sortOrder: String(service.sortOrder),
    });
    setOpen(true);
  }

  async function save() {
    setSaving(true);
    try {
      const priceCents = Math.round(Number(form.price.replace(",", ".")) * 100);
      if (!Number.isFinite(priceCents) || priceCents < 0) throw new Error("Informe um preço válido.");
      const body = {
        name: form.name,
        description: form.description,
        imageUrl: form.imageUrl || null,
        priceCents,
        durationMinutes: Number(form.duration),
        active: form.active,
        sortOrder: Number(form.sortOrder),
      };
      if (editing) await apiRequest(`/admin/services/${editing.id}`, { method: "PATCH", body });
      else await apiRequest("/admin/services", { method: "POST", body });
      notify(editing ? "Serviço atualizado." : "Serviço criado.");
      setOpen(false);
      await load();
    } catch (error) {
      notify(error instanceof Error ? error.message : "Erro ao salvar serviço.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function toggle(service: Service) {
    try {
      await apiRequest(`/admin/services/${service.id}`, { method: "PATCH", body: { active: !service.active } });
      notify(service.active ? "Serviço desativado." : "Serviço ativado.");
      await load();
    } catch (error) {
      notify(error instanceof Error ? error.message : "Erro ao atualizar serviço.", "error");
    }
  }

  async function remove(service: Service) {
    if (!window.confirm(`Excluir o serviço "${service.name}"?`)) return;
    try {
      await apiRequest(`/admin/services/${service.id}`, { method: "DELETE" });
      notify("Serviço excluído.");
      await load();
    } catch (error) {
      notify(error instanceof Error ? error.message : "Erro ao excluir.", "error");
    }
  }

  return (
    <div className="space-y-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[0.62rem] font-semibold uppercase tracking-luxe text-cream">Catálogo</p>
          <h1 className="mt-2 font-display text-4xl text-bone">Serviços</h1>
          <p className="mt-2 text-sm text-mist">Preços, durações e disponibilidade usados no site e na agenda.</p>
        </div>
        <Button onClick={openCreate}><Plus className="h-4 w-4" /> Novo serviço</Button>
      </div>

      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {services.map((service) => (
          <article key={service.id} className={`border bg-ink-900 p-4 ${service.active ? "border-white/[0.08]" : "border-white/[0.05] opacity-60"}`}>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[0.55rem] uppercase tracking-luxe text-cream">{service.durationMinutes} minutos</p>
                <h2 className="mt-1.5 break-words font-display text-2xl leading-tight text-bone">{service.name}</h2>
              </div>
              <p className="shrink-0 font-display text-xl text-cream-light">{formatMoney(service.priceCents)}</p>
            </div>
            <p className="mt-3 min-h-14 text-xs leading-relaxed text-mist">{service.description}</p>
            <p className="mt-2 text-[0.55rem] uppercase tracking-luxe text-mist/70">{service._count?.appointments ?? 0} agendamento(s)</p>
            <div className="mt-4 flex flex-wrap gap-1.5 border-t border-white/[0.07] pt-3">
              <Button size="sm" variant="outline" onClick={() => openEdit(service)}><Pencil className="h-3 w-3" /> Editar</Button>
              <Button size="sm" variant="ghost" onClick={() => toggle(service)}>{service.active ? "Desativar" : "Ativar"}</Button>
              <Button size="sm" variant="ghost" onClick={() => remove(service)}><Trash2 className="h-3 w-3" /> Excluir</Button>
            </div>
          </article>
        ))}
      </div>

      <Modal open={open} title={editing ? "Editar serviço" : "Novo serviço"} onClose={() => setOpen(false)} size="lg">
        <div className="space-y-4">
          <label className="block">
            <span className="text-[0.6rem] uppercase tracking-luxe text-mist">Nome</span>
            <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="mt-2 w-full border border-white/15 bg-ink px-3 py-2.5 text-sm text-bone" />
          </label>
          <label className="block">
            <span className="text-[0.6rem] uppercase tracking-luxe text-mist">Descrição</span>
            <textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} rows={4} className="mt-2 w-full border border-white/15 bg-ink px-3 py-2.5 text-sm text-bone" />
          </label>
          <label className="block">
            <span className="text-[0.6rem] uppercase tracking-luxe text-mist">URL da imagem</span>
            <input value={form.imageUrl} onChange={(event) => setForm({ ...form, imageUrl: event.target.value })} placeholder="/images/servico.jpg" className="mt-2 w-full border border-white/15 bg-ink px-3 py-2.5 text-sm text-bone" />
          </label>
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="block">
              <span className="text-[0.6rem] uppercase tracking-luxe text-mist">Preço (R$)</span>
              <input value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} placeholder="50,00" className="mt-2 w-full border border-white/15 bg-ink px-3 py-2.5 text-sm text-bone" />
            </label>
            <label className="block">
              <span className="text-[0.6rem] uppercase tracking-luxe text-mist">Duração (min)</span>
              <input type="number" min={5} step={5} value={form.duration} onChange={(event) => setForm({ ...form, duration: event.target.value })} className="mt-2 w-full border border-white/15 bg-ink px-3 py-2.5 text-sm text-bone" />
            </label>
            <label className="block">
              <span className="text-[0.6rem] uppercase tracking-luxe text-mist">Ordem</span>
              <input type="number" min={0} value={form.sortOrder} onChange={(event) => setForm({ ...form, sortOrder: event.target.value })} className="mt-2 w-full border border-white/15 bg-ink px-3 py-2.5 text-sm text-bone" />
            </label>
          </div>
          <label className="flex items-center gap-3 text-sm text-mist">
            <input type="checkbox" checked={form.active} onChange={(event) => setForm({ ...form, active: event.target.checked })} /> Serviço ativo no site e na agenda
          </label>
          <Button className="w-full" disabled={saving || form.name.length < 2 || form.description.length < 5} onClick={save}>
            {saving ? "Salvando..." : "Salvar serviço"}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
