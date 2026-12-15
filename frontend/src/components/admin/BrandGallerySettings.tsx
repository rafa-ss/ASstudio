import { useCallback, useEffect, useRef, useState } from "react";
import { ImagePlus, Images, Save, Trash2 } from "lucide-react";
import { apiGet, apiRequest, apiUpload } from "../../services/api";
import { refreshPublicSettings } from "../../hooks/usePublicSettings";
import { Button } from "../ui/Button";
import { useToast } from "./Toast";
import { LogoEditor } from "./LogoEditor";

interface GalleryImage {
  id: number;
  url: string;
  title: string | null;
  alt: string;
  category: string | null;
  sortOrder: number;
  active: boolean;
}

interface BrandGallerySettingsProps {
  section: "general" | "gallery";
  settings: Record<string, string>;
  onSettingsChange: (settings: Record<string, string>) => void;
}

const categories = [
  { value: "cortes", label: "Cortes" },
  { value: "barba", label: "Barba" },
  { value: "acabamento", label: "Acabamento" },
];

function validImage(file: File) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    return "Use uma imagem JPG, PNG ou WebP.";
  }
  if (file.size > 5 * 1024 * 1024) return "A imagem deve ter no máximo 5 MB.";
  return "";
}

export function BrandGallerySettings({ section, settings, onSettingsChange }: BrandGallerySettingsProps) {
  const { notify } = useToast();
  const logoInput = useRef<HTMLInputElement>(null);
  const galleryInput = useRef<HTMLInputElement>(null);
  const [editorFile, setEditorFile] = useState<File | null>(null);
  const [savingLogo, setSavingLogo] = useState(false);
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [loadingGallery, setLoadingGallery] = useState(true);
  const [adding, setAdding] = useState(false);
  const [savingId, setSavingId] = useState<number | null>(null);
  const [newImage, setNewImage] = useState<{ title: string; alt: string; category: string; file: File | null }>({
    title: "",
    alt: "",
    category: "cortes",
    file: null,
  });

  const loadGallery = useCallback(async () => {
    const data = await apiGet<{ images: GalleryImage[] }>("/admin/gallery");
    setImages(data.images);
  }, []);

  useEffect(() => {
    if (section !== "gallery") return;
    void loadGallery()
      .catch((error) => notify(error.message, "error"))
      .finally(() => setLoadingGallery(false));
  }, [loadGallery, notify, section]);

  async function saveSettings(patch: Record<string, string>) {
    await apiRequest("/admin/settings", { method: "PUT", body: { settings: patch } });
    onSettingsChange({ ...settings, ...patch });
    await refreshPublicSettings().catch(() => undefined);
  }

  function selectLogo(file: File) {
    const validation = validImage(file);
    if (validation) {
      notify(validation, "error");
      return;
    }
    setEditorFile(file);
  }

  async function uploadLogo(file: File) {
    setSavingLogo(true);
    try {
      const form = new FormData();
      form.append("image", file);
      const { url } = await apiUpload<{ url: string }>("/admin/uploads/image", form);
      await saveSettings({ logo_url: url });
      notify("Logo atualizada e padronizada.");
    } catch (error) {
      notify(error instanceof Error ? error.message : "Erro ao enviar a logo.", "error");
    } finally {
      setSavingLogo(false);
    }
  }

  function applyEditedLogo(file: File) {
    setEditorFile(null);
    void uploadLogo(file);
  }

  async function removeLogo() {
    if (!window.confirm("Remover a logo personalizada e voltar ao padrão?")) return;
    setSavingLogo(true);
    try {
      await saveSettings({ logo_url: "" });
      notify("Logo padrão restaurada.");
    } catch (error) {
      notify(error instanceof Error ? error.message : "Erro ao remover a logo.", "error");
    } finally {
      setSavingLogo(false);
    }
  }

  async function addImage() {
    if (!newImage.file) {
      notify("Selecione uma imagem para enviar.", "error");
      return;
    }
    if (newImage.alt.trim().length < 2) {
      notify("Informe uma descrição para a imagem.", "error");
      return;
    }
    const validation = validImage(newImage.file);
    if (validation) {
      notify(validation, "error");
      return;
    }
    setAdding(true);
    try {
      const form = new FormData();
      form.append("image", newImage.file);
      const { url } = await apiUpload<{ url: string }>("/admin/uploads/image", form);
      await apiRequest("/admin/gallery", {
        method: "POST",
        body: {
          url,
          title: newImage.title.trim() || null,
          alt: newImage.alt.trim(),
          category: newImage.category,
        },
      });
      setNewImage({ title: "", alt: "", category: "cortes", file: null });
      if (galleryInput.current) galleryInput.current.value = "";
      await loadGallery();
      notify("Imagem adicionada à galeria.");
    } catch (error) {
      notify(error instanceof Error ? error.message : "Erro ao adicionar imagem.", "error");
    } finally {
      setAdding(false);
    }
  }

  function patchImage(id: number, patch: Partial<GalleryImage>) {
    setImages((current) => current.map((image) => (image.id === id ? { ...image, ...patch } : image)));
  }

  async function saveImage(image: GalleryImage) {
    setSavingId(image.id);
    try {
      await apiRequest(`/admin/gallery/${image.id}`, {
        method: "PATCH",
        body: {
          title: image.title,
          alt: image.alt,
          category: image.category,
          sortOrder: image.sortOrder,
          active: image.active,
        },
      });
      notify("Imagem atualizada.");
      await loadGallery();
    } catch (error) {
      notify(error instanceof Error ? error.message : "Erro ao salvar imagem.", "error");
    } finally {
      setSavingId(null);
    }
  }

  async function removeImage(image: GalleryImage) {
    if (!window.confirm(`Excluir a imagem "${image.title || image.alt}" da galeria?`)) return;
    try {
      await apiRequest(`/admin/gallery/${image.id}`, { method: "DELETE" });
      notify("Imagem excluída.");
      await loadGallery();
    } catch (error) {
      notify(error instanceof Error ? error.message : "Erro ao excluir imagem.", "error");
    }
  }

  return (
    <div className="space-y-8">
      {section === "general" && (
      <section className="border border-white/[0.08] bg-ink-900 p-6">
        <div className="flex items-start gap-3">
          <ImagePlus className="mt-1 h-5 w-5 text-cream" strokeWidth={1.6} />
          <div>
            <h2 className="font-display text-2xl text-bone">Logo do site</h2>
            <p className="mt-2 text-sm text-mist">Envie uma imagem JPG, PNG ou WebP de até 5 MB. O editor padroniza a logo quadrada para o cabeçalho, rodapé e login.</p>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="grid h-24 w-24 shrink-0 place-items-center overflow-hidden border border-white/10 bg-ink p-2">
            {settings.logo_url ? (
              <img src={settings.logo_url} alt="Pré-visualização da logo" className="block h-full w-full object-contain" />
            ) : (
              <span className="text-xs text-mist">Logo padrão</span>
            )}
          </div>
          <div className="flex-1">
            <input
              ref={logoInput}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) selectLogo(file);
                event.target.value = "";
              }}
              className="block w-full text-sm text-mist file:mr-4 file:border file:border-white/15 file:bg-ink file:px-4 file:py-2.5 file:text-xs file:font-semibold file:uppercase file:tracking-luxe file:text-bone hover:file:border-cream/50"
            />
            <p className="mt-3 text-xs text-mist">Ao escolher o arquivo, o editor abrirá para ajustar o enquadramento.</p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              {savingLogo && <span className="text-sm text-cream">Salvando logo...</span>}
              {settings.logo_url && (
                <Button variant="outline" disabled={savingLogo} onClick={removeLogo}>
                  <Trash2 className="h-4 w-4" /> Remover logo
                </Button>
              )}
            </div>
          </div>
        </div>
      </section>
      )}

      {section === "gallery" && (
      <section className="border border-white/[0.08] bg-ink-900 p-6">
        <div className="flex items-start gap-3">
          <Images className="mt-1 h-5 w-5 text-cream" strokeWidth={1.6} />
          <div>
            <h2 className="font-display text-2xl text-bone">Galeria do site</h2>
            <p className="mt-2 text-sm text-mist">Inclua, edite, ordene, desative ou exclua as imagens exibidas na página inicial.</p>
          </div>
        </div>

        <div className="mt-6 grid gap-4 border border-white/[0.08] bg-ink p-4 md:grid-cols-2">
          <label className="block">
            <span className="text-[0.6rem] uppercase tracking-luxe text-mist">Título</span>
            <input value={newImage.title} onChange={(event) => setNewImage({ ...newImage, title: event.target.value })} className="mt-2 w-full border border-white/15 bg-ink-900 px-3 py-2.5 text-sm text-bone" placeholder="Ex.: Textura & degradê" />
          </label>
          <label className="block">
            <span className="text-[0.6rem] uppercase tracking-luxe text-mist">Categoria</span>
            <select value={newImage.category} onChange={(event) => setNewImage({ ...newImage, category: event.target.value })} className="mt-2 w-full border border-white/15 bg-ink-900 px-3 py-2.5 text-sm text-bone">
              {categories.map((category) => <option key={category.value} value={category.value}>{category.label}</option>)}
            </select>
          </label>
          <label className="block md:col-span-2">
            <span className="text-[0.6rem] uppercase tracking-luxe text-mist">Descrição da imagem (acessibilidade)</span>
            <input value={newImage.alt} onChange={(event) => setNewImage({ ...newImage, alt: event.target.value })} className="mt-2 w-full border border-white/15 bg-ink-900 px-3 py-2.5 text-sm text-bone" placeholder="Ex.: Corte degradê com acabamento texturizado" />
          </label>
          <label className="block md:col-span-2">
            <span className="text-[0.6rem] uppercase tracking-luxe text-mist">Arquivo</span>
            <input
              ref={galleryInput}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(event) => setNewImage({ ...newImage, file: event.target.files?.[0] ?? null })}
              className="mt-2 block w-full text-sm text-mist file:mr-4 file:border file:border-white/15 file:bg-ink-900 file:px-4 file:py-2.5 file:text-xs file:font-semibold file:uppercase file:tracking-luxe file:text-bone hover:file:border-cream/50"
            />
          </label>
          <div className="md:col-span-2">
            <Button disabled={adding} onClick={addImage}>
              <ImagePlus className="h-4 w-4" /> {adding ? "Enviando..." : "Adicionar à galeria"}
            </Button>
          </div>
        </div>

        <div className="mt-6 space-y-4">
          {loadingGallery && <p className="text-sm text-mist">Carregando imagens...</p>}
          {!loadingGallery && images.length === 0 && <p className="text-sm text-mist">Nenhuma imagem cadastrada.</p>}
          {images.map((image) => (
            <div key={image.id} className="grid gap-4 border border-white/[0.08] bg-ink p-4 md:grid-cols-[120px_1fr_auto]">
              <img src={image.url} alt={image.alt} className="h-28 w-full border border-white/10 object-cover md:w-[120px]" />
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="text-[0.58rem] uppercase tracking-luxe text-mist">Título</span>
                  <input value={image.title ?? ""} onChange={(event) => patchImage(image.id, { title: event.target.value })} className="mt-1.5 w-full border border-white/15 bg-ink-900 px-3 py-2 text-sm text-bone" />
                </label>
                <label className="block">
                  <span className="text-[0.58rem] uppercase tracking-luxe text-mist">Categoria</span>
                  <select value={image.category ?? "acabamento"} onChange={(event) => patchImage(image.id, { category: event.target.value })} className="mt-1.5 w-full border border-white/15 bg-ink-900 px-3 py-2 text-sm text-bone">
                    {categories.map((category) => <option key={category.value} value={category.value}>{category.label}</option>)}
                  </select>
                </label>
                <label className="block sm:col-span-2">
                  <span className="text-[0.58rem] uppercase tracking-luxe text-mist">Descrição</span>
                  <input value={image.alt} onChange={(event) => patchImage(image.id, { alt: event.target.value })} className="mt-1.5 w-full border border-white/15 bg-ink-900 px-3 py-2 text-sm text-bone" />
                </label>
                <label className="block">
                  <span className="text-[0.58rem] uppercase tracking-luxe text-mist">Ordem</span>
                  <input type="number" min={0} value={image.sortOrder} onChange={(event) => patchImage(image.id, { sortOrder: Number(event.target.value) })} className="mt-1.5 w-full border border-white/15 bg-ink-900 px-3 py-2 text-sm text-bone" />
                </label>
                <label className="flex items-center gap-2 self-end pb-2 text-sm text-bone">
                  <input type="checkbox" checked={image.active} onChange={(event) => patchImage(image.id, { active: event.target.checked })} />
                  Visível no site
                </label>
              </div>
              <div className="flex gap-2 md:flex-col">
                <button type="button" onClick={() => saveImage(image)} disabled={savingId === image.id} className="grid h-10 w-10 place-items-center border border-white/15 text-bone transition-colors hover:border-cream/60 hover:text-cream-light disabled:opacity-50" aria-label="Salvar imagem">
                  <Save className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => removeImage(image)} className="grid h-10 w-10 place-items-center border border-white/15 text-mist transition-colors hover:border-red-300/50 hover:text-red-200" aria-label="Excluir imagem">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
      )}

      {editorFile && (
        <LogoEditor file={editorFile} onCancel={() => setEditorFile(null)} onConfirm={applyEditedLogo} />
      )}
    </div>
  );
}