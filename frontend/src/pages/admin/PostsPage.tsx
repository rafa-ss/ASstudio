import { useCallback, useEffect, useState } from "react";
import { ImagePlus, Plus, Trash2 } from "lucide-react";
import { apiGet, apiRequest, apiUpload } from "../../services/api";
import type { BlogCategory, BlogPost } from "../../types/domain";
import { Modal } from "../../components/admin/Modal";
import { Button } from "../../components/ui/Button";
import { useToast } from "../../components/admin/Toast";
import { formatDate } from "../../lib/format";

const emptyForm = {
  title: "",
  excerpt: "",
  content: "",
  coverImageUrl: "",
  status: "DRAFT" as "DRAFT" | "PUBLISHED",
  categoryId: "" as string,
  seoTitle: "",
  seoDescription: "",
};

function validateImage(file: File) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    return "Use uma imagem JPG, PNG ou WebP.";
  }
  if (file.size > 5 * 1024 * 1024) return "A imagem deve ter no máximo 5 MB.";
  return "";
}

export function PostsPage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [categories, setCategories] = useState<BlogCategory[]>([]);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<BlogPost | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [newCategory, setNewCategory] = useState("");
  const [coverImageFile, setCoverImageFile] = useState<File | null>(null);
  const [coverImagePreview, setCoverImagePreview] = useState("");
  const [saving, setSaving] = useState(false);
  const { notify } = useToast();

  useEffect(() => {
    return () => {
      if (coverImagePreview.startsWith("blob:")) URL.revokeObjectURL(coverImagePreview);
    };
  }, [coverImagePreview]);

  const load = useCallback(async () => {
    const params = new URLSearchParams();
    if (status) params.set("status", status);
    if (search) params.set("search", search);
    const [postsData, categoriesData] = await Promise.all([
      apiGet<{ posts: BlogPost[] }>(`/admin/posts?${params}`),
      apiGet<{ categories: BlogCategory[] }>("/admin/categories"),
    ]);
    setPosts(postsData.posts);
    setCategories(categoriesData.categories);
  }, [status, search]);

  useEffect(() => {
    void load().catch((error) => notify(error.message, "error"));
  }, [load, notify]);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setCoverImageFile(null);
    setCoverImagePreview("");
    setOpen(true);
  }

  function closeEditor() {
    setOpen(false);
    setCoverImageFile(null);
    setCoverImagePreview("");
  }

  function selectCoverImage(file: File) {
    const validation = validateImage(file);
    if (validation) {
      notify(validation, "error");
      return;
    }
    setCoverImageFile(file);
    setCoverImagePreview(URL.createObjectURL(file));
  }

  function removeCoverImage() {
    setCoverImageFile(null);
    setCoverImagePreview("");
    setForm((current) => ({ ...current, coverImageUrl: "" }));
  }

  function openEdit(post: BlogPost) {
    setEditing(post);
    setForm({
      title: post.title,
      excerpt: post.excerpt ?? "",
      content: post.content,
      coverImageUrl: post.coverImageUrl ?? "",
      status: post.status,
      categoryId: post.categoryId ? String(post.categoryId) : "",
      seoTitle: post.seoTitle ?? "",
      seoDescription: post.seoDescription ?? "",
    });
    setCoverImageFile(null);
    setCoverImagePreview(post.coverImageUrl ?? "");
    setOpen(true);
  }

  async function save() {
    setSaving(true);
    try {
      let coverImageUrl = form.coverImageUrl;
      if (coverImageFile) {
        const upload = new FormData();
        upload.append("image", coverImageFile);
        const uploaded = await apiUpload<{ url: string }>("/admin/uploads/image", upload);
        coverImageUrl = uploaded.url;
      }

      const body = {
        ...form,
        categoryId: form.categoryId ? Number(form.categoryId) : null,
        excerpt: form.excerpt || null,
        coverImageUrl: coverImageUrl || null,
        seoTitle: form.seoTitle || null,
        seoDescription: form.seoDescription || null,
      };
      if (editing) await apiRequest(`/admin/posts/${editing.id}`, { method: "PATCH", body });
      else await apiRequest("/admin/posts", { method: "POST", body });
      notify(editing ? "Publicação atualizada." : "Publicação criada.");
      closeEditor();
      await load();
    } catch (error) {
      notify(error instanceof Error ? error.message : "Erro ao salvar publicação.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function remove(post: BlogPost) {
    if (!window.confirm(`Excluir a publicação "${post.title}"?`)) return;
    try {
      await apiRequest(`/admin/posts/${post.id}`, { method: "DELETE" });
      notify("Publicação excluída.");
      await load();
    } catch (error) {
      notify(error instanceof Error ? error.message : "Erro ao excluir.", "error");
    }
  }

  async function addCategory() {
    if (newCategory.trim().length < 2) return;
    try {
      await apiRequest("/admin/categories", { method: "POST", body: { name: newCategory } });
      setNewCategory("");
      notify("Categoria criada.");
      await load();
    } catch (error) {
      notify(error instanceof Error ? error.message : "Erro ao criar categoria.", "error");
    }
  }

  async function removeCategory(category: BlogCategory) {
    if (!window.confirm(`Excluir a categoria "${category.name}"? As publicações serão mantidas sem categoria.`)) return;
    try {
      await apiRequest(`/admin/categories/${category.id}`, { method: "DELETE" });
      notify("Categoria excluída.");
      await load();
    } catch (error) {
      notify(error instanceof Error ? error.message : "Erro ao excluir categoria.", "error");
    }
  }

  return (
    <div className="space-y-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[0.62rem] font-semibold uppercase tracking-luxe text-cream">Conteúdo</p>
          <h1 className="mt-2 font-display text-4xl text-bone">Publicações</h1>
          <p className="mt-2 text-sm text-mist">Crie artigos, organize categorias e publique no blog.</p>
        </div>
        <Button onClick={openCreate}><Plus className="h-4 w-4" /> Nova publicação</Button>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_300px]">
        <div className="space-y-4">
          <div className="flex flex-col gap-3 border border-white/[0.08] bg-ink-900 p-4 sm:flex-row">
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar por título..." className="h-10 flex-1 border border-white/15 bg-ink px-3 text-sm text-bone" />
            <select value={status} onChange={(event) => setStatus(event.target.value)} className="h-10 border border-white/15 bg-ink px-3 text-sm text-bone">
              <option value="">Todos os status</option>
              <option value="DRAFT">Rascunhos</option>
              <option value="PUBLISHED">Publicados</option>
            </select>
          </div>
          <div className="divide-y divide-white/[0.07] border border-white/[0.08] bg-ink-900">
            {posts.map((post) => (
              <article key={post.id} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`border px-2 py-1 text-[0.54rem] uppercase tracking-luxe ${post.status === "PUBLISHED" ? "border-emerald-300/40 text-emerald-200" : "border-white/20 text-mist"}`}>
                      {post.status === "PUBLISHED" ? "Publicado" : "Rascunho"}
                    </span>
                    {post.category && <span className="text-[0.58rem] uppercase tracking-luxe text-cream">{post.category.name}</span>}
                  </div>
                  <h2 className="mt-2 font-display text-2xl text-bone">{post.title}</h2>
                  <p className="mt-1 text-xs text-mist">Atualizado em {formatDate(post.updatedAt)}</p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <Button size="md" variant="outline" onClick={() => openEdit(post)}>Editar</Button>
                  <Button size="md" variant="ghost" onClick={() => remove(post)}><Trash2 className="h-3.5 w-3.5" /></Button>
                </div>
              </article>
            ))}
            {!posts.length && <p className="p-10 text-center text-sm text-mist">Nenhuma publicação encontrada.</p>}
          </div>
        </div>

        <aside className="h-fit border border-white/[0.08] bg-ink-900 p-5">
          <h2 className="text-[0.62rem] font-semibold uppercase tracking-luxe text-cream">Categorias</h2>
          <div className="mt-4 flex gap-2">
            <input value={newCategory} onChange={(event) => setNewCategory(event.target.value)} placeholder="Nova categoria" className="h-10 min-w-0 flex-1 border border-white/15 bg-ink px-3 text-sm text-bone" />
            <Button size="md" variant="outline" onClick={addCategory}>+</Button>
          </div>
          <ul className="mt-4 space-y-2">
            {categories.map((category) => (
              <li key={category.id} className="flex items-center justify-between gap-2 text-sm text-mist">
                <span>{category.name} <span className="text-xs text-mist/60">({category._count?.posts ?? 0})</span></span>
                <button type="button" onClick={() => removeCategory(category)} className="text-mist/60 hover:text-red-200" aria-label={`Excluir ${category.name}`}>
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        </aside>
      </div>

      <Modal open={open} title={editing ? "Editar publicação" : "Nova publicação"} onClose={closeEditor} size="xl">
        <div className="space-y-4">
          <label className="block">
            <span className="text-[0.6rem] uppercase tracking-luxe text-mist">Título</span>
            <input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} className="mt-2 w-full border border-white/15 bg-ink px-3 py-2.5 text-sm text-bone" />
          </label>
          <label className="block">
            <span className="text-[0.6rem] uppercase tracking-luxe text-mist">Resumo</span>
            <textarea value={form.excerpt} onChange={(event) => setForm({ ...form, excerpt: event.target.value })} rows={2} className="mt-2 w-full border border-white/15 bg-ink px-3 py-2.5 text-sm text-bone" />
          </label>
          <label className="block">
            <span className="text-[0.6rem] uppercase tracking-luxe text-mist">Conteúdo</span>
            <textarea value={form.content} onChange={(event) => setForm({ ...form, content: event.target.value })} rows={12} className="mt-2 w-full border border-white/15 bg-ink px-3 py-2.5 text-sm leading-relaxed text-bone" placeholder="Escreva o artigo. Separe parágrafos com uma linha em branco." />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <span className="text-[0.6rem] uppercase tracking-luxe text-mist">Imagem de capa</span>
              <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="grid h-32 w-full shrink-0 place-items-center overflow-hidden border border-white/10 bg-ink sm:w-52">
                  {coverImagePreview ? (
                    <img src={coverImagePreview} alt="Pré-visualização da capa" className="h-full w-full object-cover" />
                  ) : (
                    <span className="px-3 text-center text-xs text-mist">Nenhuma imagem</span>
                  )}
                </div>
                <div>
                  <input
                    id="post-cover-upload"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="sr-only"
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (file) selectCoverImage(file);
                      event.target.value = "";
                    }}
                  />
                  <label
                    htmlFor="post-cover-upload"
                    className="inline-flex cursor-pointer items-center gap-2 border border-cream/50 px-4 py-2.5 text-[0.65rem] font-semibold uppercase tracking-luxe text-cream-light transition-colors hover:border-cream hover:bg-cream/10"
                  >
                    <ImagePlus className="h-4 w-4" />
                    {coverImagePreview ? "Trocar imagem" : "Enviar imagem"}
                  </label>
                  <p className="mt-2 text-xs leading-relaxed text-mist">JPG, PNG ou WebP de até 5 MB.</p>
                  {coverImagePreview && (
                    <button
                      type="button"
                      onClick={removeCoverImage}
                      className="mt-2 inline-flex items-center gap-1.5 text-xs text-mist transition-colors hover:text-red-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Remover imagem
                    </button>
                  )}
                </div>
              </div>
            </div>
            <label className="block">
              <span className="text-[0.6rem] uppercase tracking-luxe text-mist">Categoria</span>
              <select value={form.categoryId} onChange={(event) => setForm({ ...form, categoryId: event.target.value })} className="mt-2 w-full border border-white/15 bg-ink px-3 py-2.5 text-sm text-bone">
                <option value="">Sem categoria</option>
                {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="text-[0.6rem] uppercase tracking-luxe text-mist">Título SEO</span>
              <input value={form.seoTitle} onChange={(event) => setForm({ ...form, seoTitle: event.target.value })} className="mt-2 w-full border border-white/15 bg-ink px-3 py-2.5 text-sm text-bone" />
            </label>
            <label className="block">
              <span className="text-[0.6rem] uppercase tracking-luxe text-mist">Status</span>
              <select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value as "DRAFT" | "PUBLISHED" })} className="mt-2 w-full border border-white/15 bg-ink px-3 py-2.5 text-sm text-bone">
                <option value="DRAFT">Rascunho</option>
                <option value="PUBLISHED">Publicado</option>
              </select>
            </label>
          </div>
          <label className="block">
            <span className="text-[0.6rem] uppercase tracking-luxe text-mist">Descrição SEO</span>
            <textarea value={form.seoDescription} onChange={(event) => setForm({ ...form, seoDescription: event.target.value })} rows={2} className="mt-2 w-full border border-white/15 bg-ink px-3 py-2.5 text-sm text-bone" />
          </label>
          <Button className="w-full" disabled={saving || form.title.length < 3 || form.content.length < 10} onClick={save}>
            {saving ? (coverImageFile ? "Enviando imagem..." : "Salvando...") : "Salvar publicação"}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
