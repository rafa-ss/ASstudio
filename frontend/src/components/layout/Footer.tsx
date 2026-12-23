import { ArrowUpRight, AtSign } from "lucide-react";
import { Logo } from "../brand/Logo";
import { Container } from "../ui/Container";
import { navigation } from "../../content/site";
import { usePublicSettings } from "../../hooks/usePublicSettings";
import { useApiHealth } from "../../hooks/useApiHealth";

const CURRENT_YEAR = new Date().getFullYear();

export function Footer() {
  const health = useApiHealth();
  const bootstrap = usePublicSettings();
  const settings = bootstrap?.settings;
  const whatsapp = settings?.whatsappNumber
    ? `https://wa.me/${settings.whatsappNumber.replace(/\D/g, "")}?text=${encodeURIComponent("Olá! Gostaria de tirar uma dúvida sobre a AS Studio.")}`
    : "";
  const instagramUrl = settings?.instagramUrl ?? "";

  return (
    <footer className="relative border-t border-white/[0.06] bg-ink-950">
      <Container className="grid grid-cols-2 gap-8 py-10 sm:py-16 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr]">
        <div className="col-span-2 max-w-sm lg:col-span-1">
          <Logo />
          <p className="mt-4 text-sm leading-relaxed text-mist sm:mt-6">
            Corte, barba e acabamento com atenção total em cada detalhe. Uma experiência feita para quem valoriza
            presença, cuidado e pontualidade.
          </p>
          {whatsapp && (
            <a
              href={whatsapp}
              target="_blank"
              rel="noreferrer"
              className="mt-6 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-luxe text-cream-light transition-colors hover:text-cream"
            >
              <AtSign className="h-4 w-4" />
              Falar com a AS Studio
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          )}
        </div>

        <div>
          <h3 className="text-[0.65rem] font-semibold uppercase tracking-luxe text-cream">Navegação</h3>
          <ul className="mt-4 space-y-2 sm:mt-6 sm:space-y-3">
            {navigation.map((item) => (
              <li key={item.href}>
                <a href={item.href} className="text-sm text-mist transition-colors hover:text-bone">
                  {item.label}
                </a>
              </li>
            ))}
            <li>
              <a href="/agendamento" className="text-sm text-mist transition-colors hover:text-bone">
                Agendamento
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-[0.65rem] font-semibold uppercase tracking-luxe text-cream">Atendimento</h3>
          <ul className="mt-6 space-y-3 text-sm text-mist">
            <li>Com hora marcada</li>
            <li>Pagamento presencial</li>
            <li>Confirmação antes da visita</li>
            <li>Seus dados usados apenas para o atendimento</li>
          </ul>
          {instagramUrl && (
            <a
              href={instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex items-center gap-2 text-sm text-mist transition-colors hover:text-cream-light sm:mt-6"
            >
              <AtSign className="h-4 w-4" /> Instagram <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </Container>

      <div className="border-t border-white/[0.06]">
        <Container className="flex flex-col gap-3 py-6 text-[0.68rem] uppercase tracking-[0.16em] text-mist/70 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <p>© {CURRENT_YEAR} AS Studio. Todos os direitos reservados.</p>
            <span aria-hidden="true">·</span>
            <a
              href="https://github.com/rafa-ss"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 transition-colors hover:text-cream-light"
              aria-label="GitHub de rafa-ss (abre em nova aba)"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" className="h-3.5 w-3.5 fill-current">
                <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.3-1.23 3.3-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 21.795 24 17.298 24 12c0-6.627-5.373-12-12-12" />
              </svg>
              @rafa-ss
            </a>
          </div>
          {import.meta.env.DEV && (
            <p className="flex items-center gap-2" title="Indicador visível apenas em desenvolvimento">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  health.status === "online"
                    ? "bg-emerald-400"
                    : health.status === "offline"
                      ? "bg-red-400"
                      : "bg-cream"
                }`}
              />
              API {health.status === "online" ? `online · v${health.data.version}` : health.status === "offline" ? "offline" : "verificando"}
            </p>
          )}
        </Container>
      </div>
    </footer>
  );
}
