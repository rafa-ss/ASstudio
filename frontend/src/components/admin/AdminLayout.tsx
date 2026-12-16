import { useEffect, useState } from "react";
import { CalendarClock, CalendarDays, FileText, Globe, LayoutDashboard, LogOut, Menu, Scissors, Settings, Users, X } from "lucide-react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { Logo } from "../brand/Logo";
import { cn } from "../../lib/cn";

const links = [
  { to: "/admin", label: "Dashboard", description: "Resumo do dia", icon: LayoutDashboard, end: true },
  { to: "/admin/agenda", label: "Agenda", description: "Horários e bloqueios", icon: CalendarClock },
  { to: "/admin/agendamentos", label: "Agendamentos", description: "Consultar e atualizar", icon: CalendarDays },
  { to: "/admin/servicos", label: "Serviços", description: "Preços e duração", icon: Scissors },
  { to: "/admin/clientes", label: "Clientes", description: "Cadastro e histórico", icon: Users },
  { to: "/admin/blog", label: "Publicações", description: "Conteúdos do blog", icon: FileText },
  { to: "/admin/configuracoes", label: "Configurações", description: "Avisos, horários e aparência", icon: Settings },
];

const mobileLinks = [links[0], links[1], links[2], links[6]];

export function AdminLayout() {
  const [open, setOpen] = useState(false);
  const { logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const currentLink = links.find((link) =>
    link.end ? pathname === link.to : pathname === link.to || pathname.startsWith(`${link.to}/`),
  );

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  async function handleLogout() {
    await logout();
    navigate("/admin/login", { replace: true });
  }

  const desktopNav = (
    <nav className="flex flex-1 flex-col gap-1" aria-label="Navegação administrativa">
      {links.map((link) => {
        const Icon = link.icon;
        return (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 border-l-2 px-5 py-3 text-[0.72rem] font-medium uppercase tracking-[0.14em] transition-colors",
                isActive
                  ? "border-cream bg-cream/10 text-cream-light"
                  : "border-transparent text-mist hover:bg-white/[0.03] hover:text-bone",
              )
            }
          >
            <Icon className="h-4 w-4 shrink-0" strokeWidth={1.6} />
            {link.label}
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-ink-950 text-bone">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-white/[0.07] bg-ink-900 lg:flex">
        <div className="border-b border-white/[0.07] px-6 py-6">
          <Logo />
          <p className="mt-3 text-[0.58rem] uppercase tracking-luxe text-cream/80">Painel administrativo</p>
        </div>
        <div className="flex flex-1 flex-col overflow-y-auto py-5">{desktopNav}</div>
        <div className="border-t border-white/[0.07] p-4">
          <a href="/" target="_blank" rel="noreferrer" className="flex items-center gap-2 px-2 py-2 text-xs text-mist transition-colors hover:text-cream-light">
            <Globe className="h-4 w-4" /> Ver site público
          </a>
        </div>
      </aside>

      <div
        className={cn(
          "fixed inset-0 z-50 bg-ink transition-opacity lg:hidden",
          open ? "visible opacity-100" : "invisible opacity-0",
        )}
        aria-hidden={!open}
      >
        <div
          id="admin-mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Menu administrativo"
          className="flex h-full w-full flex-col bg-ink-900"
        >
          <div className="flex items-center justify-between gap-4 border-b border-white/[0.07] px-5 py-4">
            <div>
              <p className="text-[0.58rem] uppercase tracking-luxe text-cream">AS Studio</p>
              <h2 className="mt-1 font-display text-2xl text-bone">Menu do painel</h2>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Fechar menu"
              className="grid h-11 w-11 shrink-0 place-items-center border border-white/15 text-bone"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto overscroll-contain px-4 py-4" aria-label="Navegação móvel completa">
            <p className="px-2 pb-3 text-xs text-mist">Escolha a seção que deseja abrir.</p>
            <div className="space-y-2">
              {links.map((link) => {
                const Icon = link.icon;
                return (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    end={link.end}
                    onClick={() => setOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        "flex items-center gap-4 border px-4 py-3.5 transition-colors",
                        isActive
                          ? "border-cream/50 bg-cream/[0.08] text-cream-light"
                          : "border-white/[0.08] bg-ink text-bone",
                      )
                    }
                  >
                    <span className="grid h-10 w-10 shrink-0 place-items-center border border-white/10 text-cream">
                      <Icon className="h-5 w-5" strokeWidth={1.6} />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-medium">{link.label}</span>
                      <span className="mt-0.5 block text-xs text-mist">{link.description}</span>
                    </span>
                  </NavLink>
                );
              })}
            </div>
          </nav>

          <div className="border-t border-white/[0.07] p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center gap-2 border border-white/10 px-4 py-3 text-sm text-mist"
            >
              <Globe className="h-4 w-4" /> Ver site público
            </a>
          </div>
        </div>
      </div>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-white/[0.07] bg-ink-950/95 px-4 backdrop-blur-xl sm:h-[72px] sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              className="flex h-11 shrink-0 items-center gap-2 border border-white/15 px-3 text-bone lg:hidden"
              onClick={() => setOpen(true)}
              aria-label="Abrir menu de navegação"
              aria-expanded={open}
              aria-controls="admin-mobile-menu"
            >
              <Menu className="h-5 w-5" />
              <span className="text-[0.62rem] font-semibold uppercase tracking-luxe">Menu</span>
            </button>
            <div className="min-w-0">
              <p className="text-[0.55rem] uppercase tracking-luxe text-cream">AS Studio</p>
              <p className="mt-0.5 truncate text-sm font-medium text-bone">{currentLink?.label || "Painel"}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            aria-label="Sair do painel"
            className="flex h-11 shrink-0 items-center gap-2 border border-white/15 px-3 text-mist transition-colors hover:border-red-300/50 hover:text-red-200 sm:px-4"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden text-[0.62rem] font-semibold uppercase tracking-luxe sm:inline">Sair</span>
          </button>
        </header>

        <main className="p-4 pb-24 sm:p-6 sm:pb-24 lg:p-8">
          <Outlet />
        </main>
      </div>

      <nav
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-white/10 bg-ink-950/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden"
        aria-label="Navegação móvel administrativa"
      >
        {mobileLinks.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                cn(
                  "flex min-h-[68px] min-w-0 flex-col items-center justify-center gap-1.5 px-1 py-2 text-center transition-colors",
                  isActive ? "bg-cream/[0.08] text-cream-light" : "text-mist hover:text-bone",
                )
              }
            >
              <Icon className="h-5 w-5 shrink-0" strokeWidth={1.6} />
              <span className="max-w-full text-[0.62rem] font-medium leading-tight">
                {link.label}
              </span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}
