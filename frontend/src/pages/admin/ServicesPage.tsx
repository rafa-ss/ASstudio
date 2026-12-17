import { useCallback, useEffect, useState } from "react";
import { ImagePlus, Pencil, Plus, Trash2 } from "lucide-react";
import { apiGet, apiRequest, apiUpload, formatMoney } from "../../services/api";
import type { Service } from "../../types/domain";
import { Modal } from "../../components/admin/Modal";
import { Button } from "../../components/ui/Button";
import { useToast } from "../../components/admin/Toast";

const emptyForm = { name: "", description: "", imageUrl: "", price: "", duration: "30", active: true, sortOrder: "0" };

function validateImage(file: File) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    return "Use uma imagem JPG, PNG ou WebP.";
  }
  if (file.size > 5 * 1024 * 1024) return "A imagem deve ter no máximo 5 MB.";
  return "";
}

export function ServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Service | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");
  const [saving, setSaving] = useState(false);
  const { notify } = useToast();

  useEffect(() => {
    return () => {
      if (imagePreview.startsWith("blob:")) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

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
    setImageFile(null);
    setImagePreview("");
    setOpen(true);
  }

  function closeEditor() {
    setOpen(false);
    setImageFile(null);
    setImagePreview("");
  }

  function selectImage(file: File) {
    const validation = validateImage(file);
    if (validation) {
      notify(validation, "error");
      return;
    }
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  }

  function removeImage() {
    setImageFile(null);
    setImagePreview("");
    setForm((current) => ({ ...current, imageUrl: "" }));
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
    setImageFile(null);
    setImagePreview(service.imageUrl ?? "");
    setOpen(true);
  }

  async function save() {
    setSaving(true);
    try {
      const priceCents = Math.round(Number(form.price.replace(",", ".")) * 100);
      if (!Number.isFinite(priceCents) || priceCents < 0) throw new Error("Informe um preço válido.");

      let imageUrl = form.imageUrl;
      if (imageFile) {
        const upload = new FormData();
        upload.append("image", imageFile);
        const uploaded = await apiUpload<{ url: string }>("/admin/uploads/image", upload);
        imageUrl = uploaded.url;
      }

      const body = {
        name: form.name,
        description: form.description,
        imageUrl: imageUrl || null,
        priceCents,
        durationMinutes: Number(form.duration),
        active: form.active,
        sortOrder: Number(form.sortOrder),
      };
      if (editing) await apiRequest(`/admin/services/${editing.id}`, { method: "PATCH", body });
      else await apiRequest("/admin/services", { method: "POST", body });
      notify(editing ? "Serviço atualizado." : "Serviço criado.");
      closeEditor();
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

      <div className="grid gap-4">
        {services.map((service) => (
          <article
            key={service.id}
            className={`flex flex-col gap-5 border bg-ink-900 p-5 sm:flex-row sm:items-center ${
              service.active ? "border-white/[0.08]" : "border-white/[0.05] opacity-60"
            }`}
          >
            <div className="h-32 w-full shrink-0 overflow-hidden bg-ink-700 sm:h-24 sm:w-32">
              {service.imageUrl ? (
                <img src={service.imageUrl} alt={service.name} className="h-full w-full object-cover" />
              ) : (
                <div className="grid h-full place-items-center text-[0.58rem] uppercase tracking-luxe text-mist">Sem imagem</div>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-[0.58rem] uppercase tracking-luxe text-cream">{service.durationMinutes} minutos</p>
              <h2 className="mt-2 font-display text-3xl text-bone">{service.name}</h2>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-mist">{service.description}</p>
              <p className="mt-2 text-[0.6rem] uppercase tracking-luxe text-mist/70">
                {service._count?.appointments ?? 0} agendamento(s)
              </p>
            </div>

            <div className="flex shrink-0 flex-col gap-4 sm:items-end">
              <p className="font-display text-2xl text-cream-light">{formatMoney(service.priceCents)}</p>
              <div className="flex flex-wrap gap-2">
                <Button size="md" variant="outline" onClick={() => openEdit(service)}><Pencil className="h-3.5 w-3.5" /> Editar</Button>
                <Button size="md" variant="ghost" onClick={() => toggle(service)}>{service.active ? "Desativar" : "Ativar"}</Button>
                <Button size="md" variant="ghost" onClick={() => remove(service)}><Trash2 className="h-3.5 w-3.5" /> Excluir</Button>
              </div>
            </div>
          </article>
        ))}
      </div>

      <Modal open={open} title={editing ? "Editar serviço" : "Novo serviço"} onClose={closeEditor} size="lg">
        <div className="space-y-4">
          <label className="block">
            <span className="text-[0.6rem] uppercase tracking-luxe text-mist">Nome</span>
            <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="mt-2 w-full border border-white/15 bg-ink px-3 py-2.5 text-sm text-bone" />
          </label>
          <label className="block">
            <span className="text-[0.6rem] uppercase tracking-luxe text-mist">Descrição</span>
            <textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} rows={4} className="mt-2 w-full border border-white/15 bg-ink px-3 py-2.5 text-sm text-bone" />
          </label>
          <div>
            <span className="text-[0.6rem] uppercase tracking-luxe text-mist">Imagem do serviço</span>
            <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="grid h-28 w-full shrink-0 place-items-center overflow-hidden border border-white/10 bg-ink sm:w-36">
                {imagePreview ? (
                  <img src={imagePreview} alt="Pré-visualização do serviço" className="h-full w-full object-cover" />
                ) : (
                  <span className="px-3 text-center text-xs text-mist">Nenhuma imagem</span>
                )}
              </div>
              <div>
                <input
                  id="service-image-upload"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) selectImage(file);
                    event.target.value = "";
                  }}
                />
                <label
                  htmlFor="service-image-upload"
                  className="inline-flex cursor-pointer items-center gap-2 border border-cream/50 px-4 py-2.5 text-[0.65rem] font-semibold uppercase tracking-luxe text-cream-light transition-colors hover:border-cream hover:bg-cream/10"
                >
                  <ImagePlus className="h-4 w-4" />
                  {imagePreview ? "Trocar imagem" : "Enviar imagem"}
                </label>
                <p className="mt-2 text-xs leading-relaxed text-mist">JPG, PNG ou WebP de até 5 MB.</p>
                {imagePreview && (
                  <button
                    type="button"
                    onClick={removeImage}
                    className="mt-2 inline-flex items-center gap-1.5 text-xs text-mist transition-colors hover:text-red-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Remover imagem
                  </button>
                )}
              </div>
            </div>
          </div>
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
            {saving ? (imageFile ? "Enviando imagem..." : "Salvando...") : "Salvar serviço"}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
