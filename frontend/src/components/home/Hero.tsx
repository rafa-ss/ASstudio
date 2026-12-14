import { CalendarCheck, Clock3, HandCoins } from "lucide-react";
import { ButtonLink } from "../ui/Button";
import { Container } from "../ui/Container";
import { differentials } from "../../content/site";

const icons = [CalendarCheck, Clock3, HandCoins];

export function Hero() {
  return (
    <section id="inicio" className="relative isolate overflow-hidden bg-ink">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_75%_30%,rgba(212,190,162,0.10),transparent_55%)]" />
      <div className="noise pointer-events-none absolute inset-0 -z-10" />

      <Container className="grid items-center gap-14 pb-16 pt-32 sm:pt-40 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:pb-20 lg:pt-44">
        <div className="max-w-2xl">
          <div className="animate-rise flex items-center gap-4" style={{ animationDelay: "0.1s" }}>
            <span className="h-px w-12 bg-cream" />
            <p className="text-[0.66rem] font-semibold uppercase tracking-luxe text-cream-light sm:text-xs">
              Barbearia · Atendimento com hora marcada
            </p>
          </div>

          <h1
            className="animate-rise mt-7 font-display text-[3.4rem] font-medium leading-[0.98] tracking-tight text-bone sm:text-7xl lg:text-[5.2rem] xl:text-[6rem]"
            style={{ animationDelay: "0.22s" }}
          >
            Seu estilo.
            <br />
            <span className="cream-text italic">Nossa assinatura.</span>
          </h1>

          <p
            className="animate-rise mt-7 max-w-xl text-base leading-relaxed text-bone/75 sm:text-lg"
            style={{ animationDelay: "0.36s" }}
          >
            Precisão no corte, cuidado em cada detalhe e um atendimento que respeita o seu tempo. Na AS Studio,
            você não é apenas mais um horário na agenda.
          </p>

          <div className="animate-rise mt-10 flex flex-col gap-4 sm:flex-row sm:items-center" style={{ animationDelay: "0.5s" }}>
            <ButtonLink to="/agendamento" size="lg" withArrow>
              Agendar horário
            </ButtonLink>
            <ButtonLink href="#sobre" variant="outline" size="lg">
              Conhecer a casa
            </ButtonLink>
          </div>
        </div>

        <div className="animate-fade relative mx-auto w-full max-w-[26rem] lg:mx-0 lg:max-w-none lg:justify-self-end" style={{ animationDelay: "0.3s" }}>
          <div className="absolute -inset-4 border border-cream/15" />
          <div className="relative aspect-[4/5] overflow-hidden border border-cream/30 bg-ink-800 shadow-[0_30px_90px_-30px_rgba(0,0,0,0.85)]">
            <img
              src="/images/hero-conceito.jpg"
              alt="Imagem conceitual de uma barbearia premium em preto e creme"
              fetchPriority="high"
              className="h-full w-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-ink/10" />
            <span className="absolute right-4 top-4 border border-white/20 bg-ink/70 px-3 py-1.5 text-[0.52rem] uppercase tracking-luxe text-bone/80 backdrop-blur-sm">
              Imagem conceitual
            </span>
            <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
              <span className="text-[0.58rem] font-semibold uppercase tracking-luxe text-cream-light">A nossa essência</span>
              <p className="mt-3 max-w-xs font-display text-2xl italic leading-snug text-bone sm:text-3xl">
                O cuidado que você vê. O padrão que você sente.
              </p>
            </div>
          </div>
          <div className="absolute -left-4 -top-4 h-20 w-20 border-l border-t border-cream/60" />
          <div className="absolute -bottom-5 -right-5 hidden border border-cream/40 bg-ink px-6 py-4 sm:block">
            <p className="font-display text-3xl text-cream-light">AS</p>
            <p className="mt-1 text-[0.52rem] uppercase tracking-luxe text-mist">Studio</p>
          </div>
        </div>
      </Container>

      <Container className="animate-fade pb-12" style={{ animationDelay: "0.7s" }}>
        <div className="grid gap-px border-t border-white/10 pt-8 sm:grid-cols-3">
          {differentials.map((item, index) => {
            const Icon = icons[index];
            return (
              <div key={item.title} className="flex items-start gap-4 py-4 sm:pr-8">
                <Icon className="mt-0.5 h-5 w-5 shrink-0 text-cream" strokeWidth={1.5} />
                <div>
                  <h2 className="text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-bone">{item.title}</h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-mist">{item.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
