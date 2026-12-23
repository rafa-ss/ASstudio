import { useCallback, useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { Container } from "../ui/Container";
import { SectionHeading } from "../ui/SectionHeading";
import { galleryItems, type GalleryItem } from "../../content/site";
import { apiGet } from "../../services/api";
import { cn } from "../../lib/cn";

const filters = [
  { id: "todos", label: "Todos" },
  { id: "cortes", label: "Cortes" },
  { id: "barba", label: "Barba" },
  { id: "acabamento", label: "Acabamento" },
] as const;

type FilterId = (typeof filters)[number]["id"];

interface GalleryApiImage {
  id: number;
  url: string;
  title: string | null;
  alt: string;
  category: string | null;
}

const EMPTY_GALLERY: GalleryItem[] = [];

function toGalleryItem(image: GalleryApiImage): GalleryItem {
  const category = image.category === "cortes" || image.category === "barba" || image.category === "acabamento"
    ? image.category
    : "acabamento";
  return {
    src: image.url,
    alt: image.alt,
    title: image.title || image.alt,
    category,
  };
}

export function GallerySection() {
  const [filter, setFilter] = useState<FilterId>("todos");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [remoteItems, setRemoteItems] = useState<GalleryItem[] | null>(null);

  useEffect(() => {
    let active = true;
    apiGet<{ images: GalleryApiImage[] }>("/public/gallery")
      .then((response) => {
        if (active) setRemoteItems(response.images.map(toGalleryItem));
      })
      .catch(() => {
        if (active) setRemoteItems(galleryItems);
      });
    return () => {
      active = false;
    };
  }, []);

  const sourceItems = remoteItems ?? EMPTY_GALLERY;
  const items = useMemo(
    () => (filter === "todos" ? sourceItems : sourceItems.filter((item) => item.category === filter)),
    [filter, sourceItems],
  );

  const closeLightbox = useCallback(() => setLightboxIndex(null), []);
  const showPrevious = useCallback(
    () => setLightboxIndex((current) => (current === null ? null : (current - 1 + items.length) % items.length)),
    [items.length],
  );
  const showNext = useCallback(
    () => setLightboxIndex((current) => (current === null ? null : (current + 1) % items.length)),
    [items.length],
  );

  useEffect(() => {
    if (lightboxIndex === null) return;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeLightbox();
      if (event.key === "ArrowLeft") showPrevious();
      if (event.key === "ArrowRight") showNext();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [lightboxIndex, closeLightbox, showPrevious, showNext]);

  const activeItem = lightboxIndex === null ? null : items[lightboxIndex];

  // Enquanto carrega ou se todas as imagens forem desativadas/excluídas, oculta a seção.
  if (remoteItems === null || remoteItems.length === 0) return null;

  return (
    <section id="galeria" className="bg-ink py-12 sm:py-24 lg:py-32">
      <Container>
        <div className="flex flex-col gap-5 sm:gap-10 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            eyebrow="Galeria"
            title="Trabalho que fala por si."
            description="Cortes, barbas e acabamentos. Uma seleção do cuidado que acontece todos os dias na cadeira da AS Studio."
          />
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar galeria">
            {filters.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={filter === item.id}
                onClick={() => {
                  setFilter(item.id);
                  setLightboxIndex(null);
                }}
                className={cn(
                  "border px-3 py-2 text-[0.58rem] font-semibold uppercase tracking-luxe transition-all duration-300 sm:px-5 sm:py-2.5 sm:text-[0.64rem]",
                  filter === item.id
                    ? "border-cream bg-cream text-onAccent"
                    : "border-white/15 text-mist hover:border-cream/50 hover:text-bone",
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5">
          {items.map((item, index) => (
            <button
              key={item.src}
              type="button"
              onClick={() => setLightboxIndex(index)}
              className={cn(
                "group relative overflow-hidden border border-white/[0.07] text-left",
                index === 0 || index === 5 ? "row-span-2" : "",
              )}
              aria-label={`Ampliar imagem: ${item.alt}`}
            >
              <img
                src={item.src}
                alt={item.alt}
                loading="lazy"
                className={cn(
                  "h-full w-full object-cover transition-transform duration-[1.2s] ease-silk group-hover:scale-105",
                  index === 0 || index === 5 ? "aspect-[3/5]" : "aspect-square",
                )}
              />
              <span className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/10 to-transparent opacity-80 transition-opacity duration-500 group-hover:opacity-100" />
              <span className="absolute inset-x-0 bottom-0 flex items-end justify-between p-2.5 sm:p-5">
                <span>
                  <span className="block text-[0.5rem] uppercase tracking-luxe text-cream sm:text-[0.56rem]">{item.category}</span>
                  <span className="mt-0.5 block font-display text-base text-bone sm:mt-1 sm:text-xl">{item.title}</span>
                </span>
                <Expand className="h-4 w-4 text-cream-light opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
              </span>
            </button>
          ))}
        </div>
      </Container>

      {activeItem && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-ink/95 p-4 backdrop-blur-md sm:p-10"
          role="dialog"
          aria-modal="true"
          aria-label="Visualização da galeria"
          onClick={closeLightbox}
        >
          <button
            type="button"
            onClick={closeLightbox}
            className="absolute right-5 top-5 grid h-11 w-11 place-items-center border border-white/20 text-bone transition-colors hover:border-cream hover:text-cream-light"
            aria-label="Fechar visualização"
          >
            <X className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              showPrevious();
            }}
            className="absolute left-4 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center border border-white/20 text-bone transition-colors hover:border-cream hover:text-cream-light sm:left-8"
            aria-label="Imagem anterior"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <figure className="max-h-full max-w-4xl" onClick={(event) => event.stopPropagation()}>
            <img src={activeItem.src} alt={activeItem.alt} className="max-h-[78vh] w-auto max-w-full object-contain" />
            <figcaption className="mt-4 text-center">
              <span className="font-display text-2xl text-bone">{activeItem.title}</span>
              <span className="ml-3 text-[0.62rem] uppercase tracking-luxe text-cream">{activeItem.category}</span>
            </figcaption>
          </figure>
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              showNext();
            }}
            className="absolute right-4 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center border border-white/20 text-bone transition-colors hover:border-cream hover:text-cream-light sm:right-8"
            aria-label="Próxima imagem"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      )}
    </section>
  );
}
