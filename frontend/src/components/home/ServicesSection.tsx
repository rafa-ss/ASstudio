import { useEffect, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, ScanFace, Scissors, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { Container } from "../ui/Container";
import { SectionHeading } from "../ui/SectionHeading";
import { apiGet, formatMoney } from "../../services/api";
import type { Service } from "../../types/domain";

const icons = [Scissors, ScanFace, Sparkles];

function getItemsPerPage() {
  if (typeof window === "undefined") return 4;
  if (window.innerWidth >= 1280) return 4;
  if (window.innerWidth >= 768) return 2;
  return 1;
}

export function ServicesSection() {
  const [services, setServices] = useState<Service[]>([]);
  const [error, setError] = useState("");
  const [page, setPage] = useState(0);
  const [perPage, setPerPage] = useState(getItemsPerPage);

  useEffect(() => {
    apiGet<{ services: Service[] }>("/public/services")
      .then((data) => setServices(data.services))
      .catch(() => setError("Os serviços estão sendo atualizados. Tente novamente em instantes."));
  }, []);

  useEffect(() => {
    const updateItemsPerPage = () => setPerPage(getItemsPerPage());
    window.addEventListener("resize", updateItemsPerPage);
    return () => window.removeEventListener("resize", updateItemsPerPage);
  }, []);

  const totalPages = Math.max(1, Math.ceil(services.length / perPage));
  const currentPage = Math.min(page, totalPages - 1);
  const start = currentPage * perPage;
  const visibleServices = services.slice(start, start + perPage);
  const showPagination = services.length > perPage;

  return (
    <section id="servicos" className="relative bg-ink py-24 sm:py-32">
      <Container>
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            eyebrow="Serviços"
            title="O essencial, feito com excelência."
            description="Escolha o cuidado ideal para o seu momento. Valores e duração são apresentados com transparência antes de você confirmar o horário."
          />
          <div className="flex flex-wrap items-center gap-4">
            {showPagination && (
              <div className="flex items-center gap-2" aria-label="Navegação dos serviços">
                <button
                  type="button"
                  onClick={() => setPage(Math.max(0, currentPage - 1))}
                  disabled={currentPage === 0}
                  aria-label="Ver serviços anteriores"
                  className="grid h-11 w-11 place-items-center border border-white/15 text-bone transition-colors hover:border-cream/60 hover:text-cream-light disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <span className="min-w-12 text-center text-xs text-mist" aria-live="polite">
                  {currentPage + 1} / {totalPages}
                </span>
                <button
                  type="button"
                  onClick={() => setPage(Math.min(totalPages - 1, currentPage + 1))}
                  disabled={currentPage >= totalPages - 1}
                  aria-label="Ver próximos serviços"
                  className="grid h-11 w-11 place-items-center border border-white/15 text-bone transition-colors hover:border-cream/60 hover:text-cream-light disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            )}
            <Link to="/agendamento" className="group inline-flex shrink-0 items-center gap-2 text-[0.7rem] font-semibold uppercase tracking-luxe text-cream-light transition-colors hover:text-cream">
              Ver agenda
              <ArrowUpRight className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-1 group-hover:-translate-y-1" />
            </Link>
          </div>
        </div>

        {error && <p className="mt-10 border border-white/[0.08] bg-ink-900 p-8 text-center text-sm text-mist">{error}</p>}
        {!error && services.length === 0 && (
          <p className="mt-10 border border-white/[0.08] bg-ink-900 p-8 text-center text-sm text-mist">
            Nenhum serviço disponível no momento.
          </p>
        )}

        {visibleServices.length > 0 && (
          <div
            key={`${currentPage}-${perPage}`}
            className="mt-14 grid animate-fade gap-6 md:grid-cols-2 xl:grid-cols-4"
            aria-live="polite"
          >
            {visibleServices.map((service, index) => {
              const Icon = icons[(start + index) % icons.length];
              return (
                <article key={service.id} className="group relative flex flex-col border border-white/[0.08] bg-ink-800 transition-all duration-500 ease-silk hover:-translate-y-1 hover:border-cream/40">
                  <div className="relative aspect-[4/3] overflow-hidden">
                    {service.imageUrl ? (
                      <img src={service.imageUrl} alt={service.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-[1.2s] ease-silk group-hover:scale-105" />
                    ) : (
                      <div className="grid h-full place-items-center bg-ink-700"><Icon className="h-10 w-10 text-cream/40" strokeWidth={1.25} /></div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-ink-800 via-ink/20 to-transparent" />
                    <span className="absolute left-5 top-5 font-display text-sm tracking-widest text-cream-light/90">
                      {String(start + index + 1).padStart(2, "0")}
                    </span>
                    <span className="absolute bottom-5 right-5 grid h-11 w-11 place-items-center border border-cream/40 bg-ink/70 text-cream-light backdrop-blur-sm">
                      <Icon className="h-5 w-5" strokeWidth={1.5} />
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-display text-3xl text-bone">{service.name}</h3>
                      <p className="shrink-0 font-display text-xl text-cream-light">{formatMoney(service.priceCents)}</p>
                    </div>
                    <p className="mt-2 text-[0.6rem] uppercase tracking-luxe text-mist">{service.durationMinutes} minutos</p>
                    <p className="mt-3 flex-1 text-sm leading-relaxed text-mist">{service.description}</p>
                    <Link to={`/agendamento?serviceId=${service.id}`} className="mt-6 inline-flex items-center gap-2 border-t border-white/[0.08] pt-5 text-[0.64rem] font-semibold uppercase tracking-luxe text-bone/80 transition-colors hover:text-cream-light">
                      Agendar este serviço
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </Container>
    </section>
  );
}