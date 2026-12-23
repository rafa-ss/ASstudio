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
  // No celular, todos os serviços aparecem em sequência, sem paginação.
  return 0;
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

  const isMobileList = perPage === 0;
  const totalPages = isMobileList ? 1 : Math.max(1, Math.ceil(services.length / perPage));
  const currentPage = isMobileList ? 0 : Math.min(page, totalPages - 1);
  const start = isMobileList ? 0 : currentPage * perPage;
  const visibleServices = isMobileList ? services : services.slice(start, start + perPage);
  const showPagination = !isMobileList && services.length > perPage;

  return (
    <section id="servicos" className="relative bg-ink py-10 sm:py-24 lg:py-32">
      <Container>
        <div className="flex flex-col gap-4 sm:gap-8 lg:flex-row lg:items-end lg:justify-between">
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
                  className="grid h-9 w-9 place-items-center border border-white/15 text-bone transition-colors hover:border-cream/60 hover:text-cream-light disabled:cursor-not-allowed disabled:opacity-30 sm:h-11 sm:w-11"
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
                  className="grid h-9 w-9 place-items-center border border-white/15 text-bone transition-colors hover:border-cream/60 hover:text-cream-light disabled:cursor-not-allowed disabled:opacity-30 sm:h-11 sm:w-11"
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
            className="mt-5 grid animate-fade gap-2 sm:mt-14 sm:gap-3 md:grid-cols-2 md:gap-6 xl:grid-cols-4"
            aria-live="polite"
          >
            {visibleServices.map((service, index) => {
              const Icon = icons[(start + index) % icons.length];
              return (
                <article key={service.id} className="group relative flex min-h-16 flex-row border border-white/[0.08] bg-ink-800 transition-all duration-500 ease-silk hover:-translate-y-1 hover:border-cream/40 sm:min-h-0 sm:flex-col">
                  <Link
                    to={`/agendamento?serviceId=${service.id}`}
                    className="absolute inset-0 z-10 sm:hidden"
                    aria-label={`Agendar ${service.name}`}
                  />
                  <div className="relative w-[35%] shrink-0 self-stretch overflow-hidden sm:aspect-[4/3] sm:w-full">
                    {service.imageUrl ? (
                      <img src={service.imageUrl} alt={service.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-[1.2s] ease-silk group-hover:scale-105" />
                    ) : (
                      <div className="grid h-full min-h-16 place-items-center bg-ink-700"><Icon className="h-7 w-7 text-cream/40 sm:h-10 sm:w-10" strokeWidth={1.25} /></div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-ink-800 via-ink/20 to-transparent" />
                    <span className="absolute left-3 top-3 font-display text-xs tracking-widest text-cream-light/90 sm:left-5 sm:top-5 sm:text-sm">
                      {String(start + index + 1).padStart(2, "0")}
                    </span>
                    <span className="absolute bottom-5 right-5 hidden h-11 w-11 place-items-center border border-cream/40 bg-ink/70 text-cream-light backdrop-blur-sm sm:grid">
                      <Icon className="h-5 w-5" strokeWidth={1.5} />
                    </span>
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col justify-center p-2.5 sm:p-6">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display text-base leading-tight text-bone sm:text-3xl">{service.name}</h3>
                      <p className="shrink-0 font-display text-sm text-cream-light sm:text-xl">{formatMoney(service.priceCents)}</p>
                    </div>
                    <p className="mt-0.5 text-[0.48rem] uppercase tracking-[0.18em] text-mist sm:mt-2 sm:text-[0.6rem] sm:tracking-luxe">{service.durationMinutes} minutos</p>
                    <p className="hidden flex-1 text-sm leading-relaxed text-mist sm:mt-3 sm:block">{service.description}</p>
                    <Link to={`/agendamento?serviceId=${service.id}`} className="mt-6 hidden items-center gap-2 border-t border-white/[0.08] pt-5 text-[0.64rem] font-semibold uppercase tracking-luxe text-bone/80 transition-colors hover:text-cream-light sm:inline-flex">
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