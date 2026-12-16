import { useEffect, useState } from "react";
import { CalendarClock, CalendarDays, FileText, Globe, LayoutDashboard, LogOut, Menu, Scissors, Settings, Users, X } from "lucide-react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { Logo } from "../brand/Logo";
import { cn } from "../../lib/cn";

const links = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/agenda", label: "Agenda", icon: CalendarClock },
  { to: "/admin/agendamentos", label: "Agendamentos", icon: CalendarDays },
  { to: "/admin/servicos", label: "Serviços", icon: Scissors },
  { to: "/admin/clientes", label: "Clientes", icon: Users },
  { to: "/admin/blog", label: "Publicações", icon: FileText },
  { to: "/admin/configuracoes", label: "Configurações", icon: Settings },
];

const mobileLinks = [
  { to: "/admin", label: "Início", icon: LayoutDashboard, end: true },
  { to: "/admin/agenda", label: "Agenda", icon: CalendarClock },
  { to: "/admin/agendamentos", label: "Agendamentos", icon: CalendarDays },
  { to: "/admin/configuracoes", label: "Ajustes", icon: Settings },
];

export function AdminLayout() {
  const [open, setOpen] = useState(false);
  const { admin, logout } = useAuth();
  const navigate = useNavigate();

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

  const nav = (
    <nav className="flex flex-1 flex-col gap-1" aria-label="Navegação administrativa">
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
                "flex items-center gap-3 border-l-2 px-5 py-3.5 text-[0.72rem] font-medium uppercase tracking-[0.14em] transition-colors",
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
        <div className="flex flex-1 flex-col overflow-y-auto py-5">{nav}</div>
        <div className="border-t border-white/[0.07] p-4">
          <a href="/" target="_blank" rel="noreferrer" className="flex items-center gap-2 px-2 py-2 text-xs text-mist transition-colors hover:text-cream-light">
            <Globe className="h-4 w-4" /> Ver site público
          </a>
        </div>
      </aside>

      <div
        className={cn(
          "fixed inset-0 z-50 bg-ink/75 backdrop-blur-sm transition-opacity lg:hidden",
          open ? "visible opacity-100" : "invisible opacity-0",
        )}
        onClick={(event) => {
          if (event.target === event.currentTarget) setOpen(false);
        }}
        aria-hidden={!open}
      >
        <div
          id="admin-mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Menu administrativo"
          className="flex h-full w-[min(88vw,20rem)] flex-col border-r border-white/10 bg-ink-900 shadow-2xl"
        >
          <div className="flex items-center justify-between gap-3 border-b border-white/[0.07] px-5 py-4">
            <Logo />
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Fechar menu"
              className="grid h-10 w-10 shrink-0 place-items-center border border-white/15 text-bone"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="flex flex-1 flex-col overflow-y-auto overscroll-contain py-4">{nav}</div>
          <div className="border-t border-white/[0.07] p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 px-2 py-2 text-xs text-mist transition-colors hover:text-cream-light"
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
              className="grid h-10 w-10 shrink-0 place-items-center border border-white/15 text-bone lg:hidden"
              onClick={() => setOpen(true)}
              aria-label="Abrir menu"
              aria-expanded={open}
              aria-controls="admin-mobile-menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <p className="text-[0.58rem] uppercase tracking-luxe text-cream">AS Studio</p>
              <p className="mt-0.5 truncate text-xs text-mist sm:text-sm">
                Olá, {admin?.name?.split(" ")[0] || "administrador"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            aria-label="Sair do painel"
            className="flex shrink-0 items-center gap-2 border border-white/15 px-3 py-2.5 text-[0.62rem] font-semibold uppercase tracking-luxe text-mist transition-colors hover:border-red-300/50 hover:text-red-200 sm:px-4"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden min-[380px]:inline">Sair</span>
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
                  "flex min-h-16 min-w-0 flex-col items-center justify-center gap-1 px-1 py-2 text-[0.55rem] font-medium uppercase tracking-wide transition-colors",
                  isActive ? "bg-cream/[0.08] text-cream-light" : "text-mist hover:text-bone",
                )
              }
            >
              <Icon className="h-5 w-5 shrink-0" strokeWidth={1.6} />
              <span className="w-full truncate text-center">{link.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}