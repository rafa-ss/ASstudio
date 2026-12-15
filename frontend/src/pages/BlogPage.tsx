import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Container } from "../components/ui/Container";
import { apiGet } from "../services/api";
import type { BlogCategory, BlogPost } from "../types/domain";
import { formatDate } from "../lib/format";

export function BlogPage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [categories, setCategories] = useState<BlogCategory[]>([]);
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = "Blog | AS Studio";
    apiGet<{ categories: BlogCategory[] }>("/public/categories")
      .then((data) => setCategories(data.categories))
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    setLoading(true);
    const query = category ? `?category=${encodeURIComponent(category)}` : "";
    apiGet<{ posts: BlogPost[] }>(`/public/posts${query}`)
      .then((data) => setPosts(data.posts))
      .catch(() => setPosts([]))
      .finally(() => setLoading(false));
  }, [category]);

  return (
    <section className="min-h-screen bg-ink pb-24 pt-36 sm:pt-44">
      <Container>
        <div className="max-w-3xl">
          <p className="text-[0.66rem] font-semibold uppercase tracking-luxe text-cream">Journal AS</p>
          <h1 className="mt-5 font-display text-5xl text-bone sm:text-6xl">Estilo, cuidado e <span className="cream-text italic">atitude.</span></h1>
          <p className="mt-5 text-base leading-relaxed text-mist">Conteúdos sobre corte, barba e cuidados para você manter a presença em dia.</p>
        </div>

        <div className="mt-10 flex flex-wrap gap-2">
          <button type="button" onClick={() => setCategory("")} className={`border px-5 py-2.5 text-[0.62rem] font-semibold uppercase tracking-luxe ${!category ? "border-cream bg-cream text-onAccent" : "border-white/15 text-mist hover:border-cream/50"}`}>Todos</button>
          {categories.map((item) => (
            <button key={item.id} type="button" onClick={() => setCategory(item.slug)} className={`border px-5 py-2.5 text-[0.62rem] font-semibold uppercase tracking-luxe ${category === item.slug ? "border-cream bg-cream text-onAccent" : "border-white/15 text-mist hover:border-cream/50"}`}>
              {item.name}
            </button>
          ))}
        </div>

        {loading ? (
          <p className="py-20 text-center text-sm text-mist">Carregando artigos...</p>
        ) : posts.length ? (
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <article key={post.id} className="group flex flex-col border border-white/[0.08] bg-ink-900">
                <Link to={`/blog/${post.slug}`} className="relative block aspect-[16/10] overflow-hidden bg-ink-800">
                  {post.coverImageUrl ? (
                    <img src={post.coverImageUrl} alt={post.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  ) : (
                    <span className="grid h-full place-items-center font-display text-5xl text-cream/30">AS</span>
                  )}
                </Link>
                <div className="flex flex-1 flex-col p-6">
                  <p className="text-[0.58rem] uppercase tracking-luxe text-cream">
                    {post.category?.name ?? "AS Studio"} · {post.publishedAt ? formatDate(post.publishedAt) : ""}
                  </p>
                  <h2 className="mt-3 font-display text-2xl leading-snug text-bone">
                    <Link to={`/blog/${post.slug}`} className="hover:text-cream-light">{post.title}</Link>
                  </h2>
                  {post.excerpt && <p className="mt-3 flex-1 text-sm leading-relaxed text-mist">{post.excerpt}</p>}
                  <Link to={`/blog/${post.slug}`} className="mt-5 inline-flex items-center gap-2 text-[0.62rem] font-semibold uppercase tracking-luxe text-cream-light hover:text-cream">
                    Ler artigo <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="mt-12 border border-white/[0.08] bg-ink-900 p-12 text-center text-sm text-mist">Nenhum artigo publicado nesta categoria.</p>
        )}
      </Container>
    </section>
  );
}
