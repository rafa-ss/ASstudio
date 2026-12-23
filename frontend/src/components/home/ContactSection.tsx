import { CalendarClock, MapPin, MessageCircle, ShieldCheck } from "lucide-react";
import { ButtonLink } from "../ui/Button";
import { Container } from "../ui/Container";
import { usePublicSettings } from "../../hooks/usePublicSettings";

export function ContactSection() {
  const bootstrap = usePublicSettings();
  const settings = bootstrap?.settings;
  const whatsapp = settings?.whatsappNumber
    ? `https://wa.me/${settings.whatsappNumber.replace(/\D/g, "")}?text=${encodeURIComponent("Olá! Gostaria de tirar uma dúvida sobre os serviços da AS Studio.")}`
    : "";
  const instagramUrl = settings?.instagramUrl ?? "";

  return (
    <section id="contato" className="relative isolate overflow-hidden bg-ink py-12 sm:py-24 lg:py-32">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgba(212,190,162,0.10),transparent_62%)]" />
      <Container>
        <div className="relative border border-cream/25 bg-ink-900/80 px-5 py-8 text-center sm:px-12 sm:py-20">
          <span className="absolute left-0 top-0 h-8 w-8 border-l border-t border-cream" />
          <span className="absolute bottom-0 right-0 h-8 w-8 border-b border-r border-cream" />

          <p className="text-[0.66rem] font-semibold uppercase tracking-luxe text-cream">Seu próximo corte</p>
          <h2 className="mx-auto mt-4 max-w-3xl font-display text-3xl leading-[1.08] text-bone sm:mt-6 sm:text-6xl">
            Reserve um horário.
            <br />
            <span className="cream-text italic">Saia renovado.</span>
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-mist sm:mt-6 sm:text-base">
            Escolha o serviço, encontre o melhor horário e receba as orientações para a sua visita. Sem cadastro e
            sem pagamento online.
          </p>
          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:mt-10 sm:flex-row sm:gap-4">
            <ButtonLink to="/agendamento" size="lg" withArrow>
              Agendar horário
            </ButtonLink>
            {whatsapp && (
              <ButtonLink href={whatsapp} target="_blank" rel="noreferrer" variant="outline" size="lg">
                <MessageCircle className="h-4 w-4" /> Tirar dúvidas
              </ButtonLink>
            )}
          </div>
        </div>

        <div className="mt-5 grid gap-px bg-white/[0.07] sm:mt-8 md:grid-cols-3">
          <div className="flex gap-3 bg-ink-950 p-4 sm:gap-4 sm:p-7">
            <CalendarClock className="h-4 w-4 shrink-0 text-cream sm:h-5 sm:w-5" strokeWidth={1.5} />
            <div>
              <h3 className="text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-bone sm:text-[0.7rem]">Horários</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-mist sm:mt-2 sm:text-sm">
                A disponibilidade real aparece no agendamento, respeitando o funcionamento da casa.
              </p>
            </div>
          </div>
          <div className="flex gap-3 bg-ink-950 p-4 sm:gap-4 sm:p-7">
            <MapPin className="h-4 w-4 shrink-0 text-cream sm:h-5 sm:w-5" strokeWidth={1.5} />
            <div>
              <h3 className="text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-bone sm:text-[0.7rem]">Localização</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-mist sm:mt-2 sm:text-sm">
                {settings?.address || "Endereço e orientações de chegada serão informados na confirmação do agendamento."}
              </p>
            </div>
          </div>
          <div className="flex gap-4 bg-ink-950 p-7">
            <ShieldCheck className="h-5 w-5 shrink-0 text-cream" strokeWidth={1.5} />
            <div>
              <h3 className="text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-bone">Seus dados</h3>
              <p className="mt-2 text-sm leading-relaxed text-mist">
                Sem criação de conta. Apenas o necessário para organizar e confirmar o seu atendimento.
              </p>
            </div>
          </div>
        </div>

        {(instagramUrl || whatsapp) && (
          <p className="mt-6 text-center text-xs text-mist sm:mt-8 sm:text-sm">
            Prefere falar com a gente?{" "}
            {whatsapp ? (
              <a href={whatsapp} target="_blank" rel="noreferrer" className="text-cream-light underline-offset-4 hover:underline">
                WhatsApp
              </a>
            ) : null}
            {whatsapp && instagramUrl ? " · " : ""}
            {instagramUrl ? (
              <a href={instagramUrl} target="_blank" rel="noreferrer" className="text-cream-light underline-offset-4 hover:underline">
                Instagram
              </a>
            ) : null}
          </p>
        )}
      </Container>
    </section>
  );
}
