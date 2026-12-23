import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Container } from "../ui/Container";
import { SectionHeading } from "../ui/SectionHeading";
import { apiGet } from "../../services/api";
import type { BlogPost } from "../../types/domain";
import { formatDate } from "../../lib/format";

export function BlogPreview() {
  const [posts, setPosts] = useState<BlogPost[]>([]);

  useEffect(() => {
    apiGet<{ posts: BlogPost[] }>("/public/posts")
      .then((data) => setPosts(data.posts.slice(0, 3)))
      .catch(() => setPosts([]));
  }, []);

  if (!posts.length) return null;

  return (
    <section id="blog" className="bg-ink py-12 sm:py-24 lg:py-32">
      <Container>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
          <SectionHeading eyebrow="Journal AS" title="Do nosso blog." description="Conteúdos sobre estilo, cuidado e manutenção para você levar a experiência AS Studio com você." />
          <Link to="/blog" className="group inline-flex shrink-0 items-center gap-2 text-[0.68rem] font-semibold uppercase tracking-luxe text-cream-light hover:text-cream">
            Ver todos <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
        <div className="mt-8 grid gap-4 sm:mt-12 sm:gap-6 md:grid-cols-3">
          {posts.map((post) => (
            <article key={post.id} className="group border border-white/[0.08] bg-ink-900">
              <Link to={`/blog/${post.slug}`} className="block aspect-[16/10] overflow-hidden bg-ink-800">
                {post.coverImageUrl ? (
                  <img src={post.coverImageUrl} alt={post.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                ) : (
                  <span className="grid h-full place-items-center font-display text-5xl text-cream/30">AS</span>
                )}
              </Link>
              <div className="p-4 sm:p-6">
                <p className="text-[0.56rem] uppercase tracking-luxe text-cream">{post.category?.name ?? "AS Studio"} · {post.publishedAt ? formatDate(post.publishedAt) : ""}</p>
                <h3 className="mt-2 font-display text-xl leading-snug text-bone sm:mt-3 sm:text-2xl"><Link to={`/blog/${post.slug}`} className="hover:text-cream-light">{post.title}</Link></h3>
                {post.excerpt && <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-mist sm:mt-3 sm:text-sm">{post.excerpt}</p>}
              </div>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
