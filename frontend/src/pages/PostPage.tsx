import { useEffect, useState } from "react";
import { ArrowLeft, Copy, MessageCircle, Share2 } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { Container } from "../components/ui/Container";
import { ButtonLink } from "../components/ui/Button";
import { apiGet } from "../services/api";
import type { BlogPost } from "../types/domain";
import { formatDate } from "../lib/format";

export function PostPage() {
  const { slug } = useParams();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!slug) return;
    setPost(null);
    setError("");
    apiGet<{ post: BlogPost }>(`/public/posts/${slug}`)
      .then((data) => {
        setPost(data.post);
        document.title = `${data.post.seoTitle || data.post.title} | AS Studio`;
        const description = document.querySelector('meta[name="description"]');
        if (description) description.setAttribute("content", data.post.seoDescription || data.post.excerpt || "");
      })
      .catch(() => setError("Artigo não encontrado ou ainda não publicado."));
  }, [slug]);

  if (error) {
    return (
      <section className="grid min-h-screen place-items-center bg-ink pt-32">
        <div className="text-center">
          <p className="font-display text-4xl text-bone">Artigo indisponível</p>
          <p className="mt-3 text-sm text-mist">{error}</p>
          <ButtonLink to="/blog" className="mt-7">Voltar ao blog</ButtonLink>
        </div>
      </section>
    );
  }

  if (!post) {
    return <section className="grid min-h-screen place-items-center bg-ink pt-32"><p className="text-sm text-mist">Carregando artigo...</p></section>;
  }

  const url = window.location.href;
  const shareText = `${post.title} — AS Studio`;

  return (
    <article className="min-h-screen bg-ink pb-24 pt-32 sm:pt-40">
      <Container className="max-w-4xl">
        <Link to="/blog" className="inline-flex items-center gap-2 text-[0.62rem] font-semibold uppercase tracking-luxe text-mist hover:text-cream-light">
          <ArrowLeft className="h-4 w-4" /> Voltar ao blog
        </Link>
        <header className="mt-8">
          <p className="text-[0.62rem] uppercase tracking-luxe text-cream">
            {post.category?.name ?? "AS Studio"} · {post.publishedAt ? formatDate(post.publishedAt) : ""}
          </p>
          <h1 className="mt-5 font-display text-4xl leading-[1.08] text-bone sm:text-6xl">{post.title}</h1>
          {post.excerpt && <p className="mt-6 text-lg leading-relaxed text-mist">{post.excerpt}</p>}
        </header>

        {post.coverImageUrl && (
          <img src={post.coverImageUrl} alt={post.title} className="mt-10 aspect-[16/9] w-full border border-white/[0.08] object-cover" />
        )}

        <div className="mt-10 space-y-6">
          {post.content.split(/\n{2,}/).map((paragraph, index) => (
            <p key={index} className="whitespace-pre-line text-base leading-8 text-bone/85">{paragraph}</p>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-5 border-t border-white/[0.08] pt-7 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-2 text-[0.62rem] uppercase tracking-luxe text-mist"><Share2 className="h-4 w-4 text-cream" /> Compartilhar</p>
          <div className="flex flex-wrap gap-2">
            <a href={`https://wa.me/?text=${encodeURIComponent(`${shareText} ${url}`)}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 border border-white/15 px-4 py-2 text-xs text-mist hover:border-cream/50 hover:text-bone">
              <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
            </a>
            <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 border border-white/15 px-4 py-2 text-xs text-mist hover:border-cream/50 hover:text-bone">
              Facebook
            </a>
            <button type="button" onClick={() => navigator.clipboard.writeText(url).then(() => setCopied(true))} className="inline-flex items-center gap-2 border border-white/15 px-4 py-2 text-xs text-mist hover:border-cream/50 hover:text-bone">
              <Copy className="h-3.5 w-3.5" /> {copied ? "Link copiado" : "Copiar link"}
            </button>
          </div>
        </div>
      </Container>
    </article>
  );
}
