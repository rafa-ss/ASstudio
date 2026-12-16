import { useCallback, useEffect, useState } from "react";
import {
  ArrowUpRight,
  CalendarCheck,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  CircleDollarSign,
  Clock3,
  Plus,
  RefreshCw,
  Scissors,
  Settings,
  Users,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { apiGet, formatMoney } from "../../services/api";
import type { DashboardData } from "../../types/domain";
import { AppointmentBadge } from "../../components/admin/StatusBadge";
import { Button } from "../../components/ui/Button";
import { formatDate, formatTime, todayISO } from "../../lib/format";
import { useAdminRealtime } from "../../hooks/useAdminRealtime";
import { cn } from "../../lib/cn";
import { PushNotificationsCard } from "../../components/admin/PushNotificationsCard";

function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  featured = false,
}: {
  label: string;
  value: string | number;
  hint: string;
  icon: typeof CalendarDays;
  featured?: boolean;
}) {
  return (
    <article className={cn("relative overflow-hidden border p-5", featured ? "border-cream/40 bg-cream/[0.08]" : "border-white/[0.08] bg-ink-900")}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[0.58rem] font-semibold uppercase tracking-luxe text-mist">{label}</p>
          <p className="mt-3 font-display text-4xl leading-none text-bone">{value}</p>
        </div>
        <span className={cn("grid h-10 w-10 shrink-0 place-items-center border", featured ? "border-cream/40 text-cream" : "border-white/10 text-cream")}>
          <Icon className="h-4 w-4" strokeWidth={1.6} />
        </span>
      </div>
      <p className="mt-4 text-xs text-mist">{hint}</p>
    </article>
  );
}

function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      <span className="grid h-12 w-12 place-items-center border border-white/10 text-mist">
        <CalendarDays className="h-5 w-5" strokeWidth={1.4} />
      </span>
      <p className="mt-4 text-sm text-bone">{title}</p>
      <p className="mt-1 max-w-xs text-xs leading-relaxed text-mist">{description}</p>
    </div>
  );
}

export function DashboardPage() {
  const navigate = useNavigate();
  const [date, setDate] = useState(todayISO());
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await apiGet<DashboardData>(`/admin/dashboard?date=${date}`);
      setData(response);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao carregar dashboard.");
    } finally {
      setLoading(false);
    }
  }, [date]);

  useEffect(() => {
    void load();
  }, [load]);

  useAdminRealtime(useCallback(() => void load(), [load]));

  const isToday = date === todayISO();
  const fullDate = new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "America/Belem",
  }).format(new Date(`${date}T12:00:00Z`));

  const stats = data
    ? [
        {
          label: "Atendimentos",
          value: data.stats.today,
          hint: `${data.stats.confirmed} confirmados para ${isToday ? "hoje" : "este dia"}`,
          icon: CalendarDays,
          featured: true,
        },
        {
          label: "Pendentes",
          value: data.stats.pending,
          hint: data.stats.pending ? "Aguardando confirmação" : "Nenhuma confirmação pendente",
          icon: CalendarClock,
        },
        {
          label: "Concluídos",
          value: data.stats.completed,
          hint: `${data.stats.cancelled} cancelamentos · ${data.stats.noShow} faltas`,
          icon: CheckCircle2,
        },
        {
          label: "Total dos serviços",
          value: formatMoney(data.stats.revenueCents),
          hint: "Soma dos atendimentos concluídos",
          icon: CircleDollarSign,
        },
      ]
    : [];

  const quickActions = [
    { to: "/admin/agenda", label: "Abrir agenda", description: "Horários e bloqueios", icon: CalendarClock },
    { to: "/admin/agendamentos", label: "Agendamentos", description: "Consultar e atualizar", icon: CalendarCheck },
    { to: "/admin/servicos", label: "Serviços", description: "Preços e duração", icon: Scissors },
    { to: "/admin/configuracoes", label: "Configurações", description: "Dados e aparência", icon: Settings },
  ];

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden border border-white/[0.08] bg-ink-900 p-6 sm:p-8">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(212,190,162,0.13),transparent_45%)]" />
        <div className="relative flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <p className="text-[0.62rem] font-semibold uppercase tracking-luxe text-cream">Painel de controle</p>
            <h1 className="mt-2 font-display text-4xl text-bone sm:text-5xl">
              {isToday ? "O movimento de hoje" : "Movimento do dia"}
            </h1>
            <p className="mt-3 text-sm capitalize text-mist">{fullDate}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="flex items-center gap-2 border border-white/15 bg-ink px-3 py-2.5">
              <CalendarDays className="h-4 w-4 text-cream" />
              <input
                type="date"
                value={date}
                onChange={(event) => setDate(event.target.value)}
                className="bg-transparent text-sm text-bone outline-none"
                aria-label="Data do resumo"
              />
            </label>
            {!isToday && (
              <Button variant="ghost" onClick={() => setDate(todayISO())}>
                Hoje
              </Button>
            )}
            <button
              type="button"
              onClick={() => void load()}
              disabled={loading}
              className="grid h-11 w-11 place-items-center border border-white/15 text-mist transition-colors hover:border-cream/60 hover:text-cream-light disabled:opacity-50"
              aria-label="Atualizar dashboard"
            >
              <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
            </button>
            <Button onClick={() => navigate("/admin/agenda")}>
              <Plus className="h-4 w-4" /> Novo agendamento
            </Button>
          </div>
        </div>
      </section>

      {error && <p className="border border-red-300/30 bg-red-300/[0.06] p-4 text-sm text-red-200">{error}</p>}

      {!data && loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="h-36 animate-pulse border border-white/[0.08] bg-ink-900" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => <StatCard key={stat.label} {...stat} />)}
        </div>
      )}

      <PushNotificationsCard />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.45fr)_minmax(320px,0.75fr)]">
        <section className="border border-white/[0.08] bg-ink-900">
          <div className="flex items-center justify-between gap-4 border-b border-white/[0.07] px-5 py-5 sm:px-6">
            <div>
              <p className="text-[0.58rem] uppercase tracking-luxe text-cream">Agenda do dia</p>
              <h2 className="mt-1 font-display text-2xl text-bone">Linha do tempo</h2>
            </div>
            <Link to="/admin/agenda" className="flex items-center gap-1 text-[0.6rem] font-semibold uppercase tracking-luxe text-mist hover:text-cream-light">
              Ver completa <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {data?.appointments.length ? (
            <div className="divide-y divide-white/[0.06]">
              {data.appointments.map((appointment) => (
                <article key={appointment.id} className="grid grid-cols-[58px_1fr] gap-4 px-5 py-5 sm:grid-cols-[72px_1fr_auto] sm:px-6">
                  <div className="border-r border-cream/25 pr-4">
                    <p className="font-display text-2xl text-cream-light">{formatTime(appointment.startAt)}</p>
                    <p className="mt-1 text-[0.58rem] uppercase tracking-wider text-mist">{appointment.service.durationMinutes} min</p>
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-medium text-bone">{appointment.customer.name}</p>
                      <AppointmentBadge status={appointment.status} />
                    </div>
                    <p className="mt-2 text-xs text-mist">{appointment.service.name}</p>
                    <p className="mt-1 text-xs text-mist">{formatMoney(appointment.service.priceCents)}</p>
                  </div>
                  <Link
                    to="/admin/agendamentos"
                    className="hidden h-9 w-9 place-items-center self-center border border-white/15 text-mist transition-colors hover:border-cream/50 hover:text-cream-light sm:grid"
                    aria-label={`Abrir agendamento de ${appointment.customer.name}`}
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState title="Agenda livre" description="Não há atendimentos nesta data. Use a agenda para criar um novo horário." />
          )}
        </section>

        <div className="space-y-6">
          <section className="border border-white/[0.08] bg-ink-900">
            <div className="border-b border-white/[0.07] px-5 py-5 sm:px-6">
              <p className="text-[0.58rem] uppercase tracking-luxe text-cream">Em seguida</p>
              <h2 className="mt-1 font-display text-2xl text-bone">Próximos horários</h2>
            </div>
            {data?.upcoming.length ? (
              <div className="divide-y divide-white/[0.06]">
                {data.upcoming.map((appointment) => (
                  <div key={appointment.id} className="flex items-center gap-4 px-5 py-4 sm:px-6">
                    <span className="grid h-10 w-10 shrink-0 place-items-center border border-cream/25 bg-cream/[0.06] text-cream">
                      <Clock3 className="h-4 w-4" strokeWidth={1.5} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm text-bone">{appointment.customer.name}</p>
                      <p className="mt-1 truncate text-xs text-mist">{appointment.service.name}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-cream-light">{formatTime(appointment.startAt)}</p>
                      <p className="mt-1 text-[0.6rem] text-mist">{formatDate(appointment.startAt)}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState title="Sem próximos horários" description="Os próximos atendimentos aparecerão aqui." />
            )}
          </section>

          <section className="border border-white/[0.08] bg-ink-900 p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl text-bone">Resumo do dia</h2>
              <Users className="h-4 w-4 text-cream" />
            </div>
            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-mist">Confirmados</dt>
                <dd className="text-bone">{data?.stats.confirmed ?? 0}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-mist">Concluídos</dt>
                <dd className="text-bone">{data?.stats.completed ?? 0}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-mist">Cancelamentos e faltas</dt>
                <dd className="text-bone">{(data?.stats.cancelled ?? 0) + (data?.stats.noShow ?? 0)}</dd>
              </div>
              <div className="flex items-center justify-between gap-4 border-t border-white/[0.08] pt-3">
                <dt className="text-mist">Clientes cadastrados</dt>
                <dd className="text-cream-light">{data?.stats.customers ?? 0}</dd>
              </div>
            </dl>
          </section>
        </div>
      </div>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-2xl text-bone">Ações rápidas</h2>
          <p className="text-xs text-mist">Atalhos para a rotina do painel</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.to}
                to={action.to}
                className="group flex items-center gap-4 border border-white/[0.08] bg-ink-900 p-4 transition-colors hover:border-cream/40 hover:bg-cream/[0.04]"
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center border border-white/10 text-cream transition-colors group-hover:border-cream/40">
                  <Icon className="h-4 w-4" strokeWidth={1.5} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm text-bone">{action.label}</span>
                  <span className="mt-1 block text-xs text-mist">{action.description}</span>
                </span>
                <ArrowUpRight className="h-4 w-4 text-mist transition-colors group-hover:text-cream-light" />
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
