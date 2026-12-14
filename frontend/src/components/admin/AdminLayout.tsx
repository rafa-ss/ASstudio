import { useState } from "react";
import { CalendarClock, CalendarDays, FileText, LayoutDashboard, LogOut, Menu, Scissors, Settings, Users, X, Globe } from "lucide-react";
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

export function AdminLayout() {
  const [open, setOpen] = useState(false);
  const { admin, logout } = useAuth();
  const navigate = useNavigate();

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
                "flex items-center gap-3 border-l-2 px-5 py-3 text-[0.72rem] font-medium uppercase tracking-[0.14em] transition-colors",
                isActive
                  ? "border-cream bg-cream/10 text-cream-light"
                  : "border-transparent text-mist hover:bg-white/[0.03] hover:text-bone",
              )
            }
          >
            <Icon className="h-4 w-4" strokeWidth={1.6} />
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
        <div className="flex flex-1 flex-col py-5">{nav}</div>
        <div className="border-t border-white/[0.07] p-4">
          <a href="/" target="_blank" rel="noreferrer" className="flex items-center gap-2 px-2 py-2 text-xs text-mist transition-colors hover:text-cream-light">
            <Globe className="h-4 w-4" /> Ver site público
          </a>
        </div>
      </aside>

      <div className={cn("fixed inset-0 z-50 bg-ink/95 transition-opacity lg:hidden", open ? "visible opacity-100" : "invisible opacity-0")}>
        <div className="flex h-full w-72 flex-col border-r border-white/10 bg-ink-900">
          <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-5">
            <Logo compact />
            <button type="button" onClick={() => setOpen(false)} aria-label="Fechar menu" className="grid h-9 w-9 place-items-center border border-white/15 text-bone">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="flex flex-1 flex-col py-5">{nav}</div>
        </div>
      </div>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-white/[0.07] bg-ink-950/95 px-5 backdrop-blur-xl sm:px-8">
          <div className="flex items-center gap-4">
            <button type="button" className="grid h-10 w-10 place-items-center border border-white/15 text-bone lg:hidden" onClick={() => setOpen(true)} aria-label="Abrir menu">
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <p className="text-[0.6rem] uppercase tracking-luxe text-cream">AS Studio</p>
              <p className="mt-0.5 text-sm text-mist">Olá, {admin?.name}</p>
            </div>
          </div>
          <button type="button" onClick={handleLogout} className="flex items-center gap-2 border border-white/15 px-4 py-2.5 text-[0.62rem] font-semibold uppercase tracking-luxe text-mist transition-colors hover:border-red-300/50 hover:text-red-200">
            <LogOut className="h-3.5 w-3.5" /> Sair
          </button>
        </header>
        <main className="p-5 sm:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
