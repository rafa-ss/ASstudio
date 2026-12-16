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
      <Container className="grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr]">
        <div className="max-w-sm">
          <Logo />
          <p className="mt-6 text-sm leading-relaxed text-mist">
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
          <ul className="mt-6 space-y-3">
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
              className="mt-6 inline-flex items-center gap-2 text-sm text-mist transition-colors hover:text-cream-light"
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
              GitHub: @rafa-ss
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
