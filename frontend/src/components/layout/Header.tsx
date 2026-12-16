import { useEffect, useState } from "react";
import { CalendarDays, Menu, UserRound, X } from "lucide-react";
import { useLocation } from "react-router-dom";
import { Logo } from "../brand/Logo";
import { ButtonLink } from "../ui/Button";
import { Container } from "../ui/Container";
import { navigation } from "../../content/site";
import { useScrollSpy } from "../../hooks/useScrollSpy";
import { cn } from "../../lib/cn";

const sectionIds = ["inicio", "servicos", "sobre", "galeria", "contato"];

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const isHome = location.pathname === "/";
  const activeId = useScrollSpy(sectionIds, isHome);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const solid = scrolled || menuOpen || !isHome;

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-500 ease-silk",
        solid ? "border-b border-white/[0.06] bg-ink/95 py-3 backdrop-blur-xl" : "bg-transparent py-5",
      )}
    >
      <Container className="flex items-center justify-between">
        <Logo />

        <nav className="hidden items-center gap-9 lg:flex" aria-label="Navegação principal">
          {navigation.map((item) => {
            const id = item.href.split("#")[1];
            const active = isHome && activeId === id;
            return (
              <a
                key={item.href}
                href={item.href}
                data-active={active}
                className={cn(
                  "link-underline text-[0.72rem] font-medium uppercase tracking-[0.18em] transition-colors duration-300",
                  active ? "text-cream-light" : "text-bone/75 hover:text-bone",
                )}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <ButtonLink
            to="/admin/login"
            variant="ghost"
            size="md"
            className="gap-2"
            aria-label="Acessar o painel administrativo"
          >
            <UserRound className="h-4 w-4" strokeWidth={1.7} />
            Entrar
          </ButtonLink>
          <ButtonLink to="/agendamento" size="md" withArrow>
            Agendar horário
          </ButtonLink>
        </div>

        <button
          type="button"
          className="flex h-11 items-center gap-2 border border-white/15 px-3 text-bone transition-colors hover:border-cream/60 hover:text-cream-light lg:hidden"
          aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          <span className="text-[0.62rem] font-semibold uppercase tracking-luxe">
            {menuOpen ? "Fechar" : "Menu"}
          </span>
        </button>
      </Container>

      <div
        className={cn(
          "fixed inset-x-0 bottom-0 top-[68px] z-40 bg-ink transition-all duration-500 ease-silk lg:hidden",
          menuOpen ? "visible opacity-100" : "invisible opacity-0",
        )}
      >
        <Container className="flex h-full flex-col justify-between gap-8 overflow-y-auto overscroll-contain py-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:py-10">
          <nav className="flex flex-col" aria-label="Navegação móvel">
            {navigation.map((item, index) => (
              <a
                key={item.href}
                href={item.href}
                className="group flex items-baseline gap-4 border-b border-white/[0.07] py-4 sm:gap-5 sm:py-5"
                onClick={() => setMenuOpen(false)}
              >
                <span className="text-[0.58rem] tracking-luxe text-cream/70">0{index + 1}</span>
                <span className="font-display text-3xl text-bone transition-colors group-hover:text-cream-light sm:text-4xl">{item.label}</span>
              </a>
            ))}
          </nav>
          <div className="space-y-3 sm:space-y-4">
            <ButtonLink to="/agendamento" size="lg" withArrow className="w-full" onClick={() => setMenuOpen(false)}>
              Agendar horário
            </ButtonLink>
            <ButtonLink
              to="/admin/login"
              variant="outline"
              size="lg"
              className="w-full"
              onClick={() => setMenuOpen(false)}
            >
              <UserRound className="h-4 w-4" strokeWidth={1.7} />
              Acesso administrativo
            </ButtonLink>
            <p className="flex items-center gap-2 text-xs leading-relaxed text-mist">
              <CalendarDays className="h-4 w-4 shrink-0 text-cream" />
              Atendimento com hora marcada e pagamento presencial.
            </p>
          </div>
        </Container>
      </div>
    </header>
  );
}
