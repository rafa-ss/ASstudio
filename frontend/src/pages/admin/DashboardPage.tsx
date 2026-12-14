import { useCallback, useEffect, useState } from "react";
import { CalendarCheck, CalendarClock, CalendarDays, CheckCircle2, CircleDollarSign, Users, XCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { apiGet, formatMoney } from "../../services/api";
import type { DashboardData } from "../../types/domain";
import { AppointmentBadge } from "../../components/admin/StatusBadge";
import { formatTime, todayISO } from "../../lib/format";
import { useAdminRealtime } from "../../hooks/useAdminRealtime";

export function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const response = await apiGet<DashboardData>(`/admin/dashboard?date=${todayISO()}`);
      setData(response);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao carregar dashboard.");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useAdminRealtime(useCallback(() => void load(), [load]));

  const cards = data
    ? [
        { label: "Agendamentos hoje", value: data.stats.today, icon: CalendarDays },
        { label: "Pendentes", value: data.stats.pending, icon: CalendarClock },
        { label: "Concluídos", value: data.stats.completed, icon: CheckCircle2 },
        { label: "Cancelamentos", value: data.stats.cancelled, icon: XCircle },
        { label: "Clientes", value: data.stats.customers, icon: Users },
        { label: "Recebido hoje", value: formatMoney(data.stats.revenueCents), icon: CircleDollarSign },
      ]
    : [];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[0.62rem] font-semibold uppercase tracking-luxe text-cream">Visão geral</p>
          <h1 className="mt-2 font-display text-4xl text-bone">Dashboard</h1>
          <p className="mt-2 text-sm text-mist">Acompanhe o movimento e os próximos atendimentos da AS Studio.</p>
        </div>
        <Link to="/admin/agenda" className="text-[0.65rem] font-semibold uppercase tracking-luxe text-cream-light hover:text-cream">
          Abrir agenda →
        </Link>
      </div>

      {error && <p className="border border-red-300/30 bg-red-300/[0.06] p-4 text-sm text-red-200">{error}</p>}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <article key={card.label} className="border border-white/[0.08] bg-ink-900 p-6">
              <div className="flex items-center justify-between">
                <p className="text-[0.6rem] uppercase tracking-luxe text-mist">{card.label}</p>
                <Icon className="h-4 w-4 text-cream" strokeWidth={1.5} />
              </div>
              <p className="mt-4 font-display text-4xl text-bone">{card.value}</p>
            </article>
          );
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="border border-white/[0.08] bg-ink-900">
          <div className="flex items-center justify-between border-b border-white/[0.07] px-6 py-5">
            <h2 className="font-display text-2xl text-bone">Agenda de hoje</h2>
            <CalendarCheck className="h-5 w-5 text-cream" strokeWidth={1.5} />
          </div>
          <div className="divide-y divide-white/[0.06]">
            {data?.appointments.length ? (
              data.appointments.map((appointment) => (
                <div key={appointment.id} className="flex items-center justify-between gap-4 px-6 py-4">
                  <div>
                    <p className="text-sm text-bone">{appointment.customer.name}</p>
                    <p className="mt-1 text-xs text-mist">{appointment.service.name} · {formatTime(appointment.startAt)}</p>
                  </div>
                  <AppointmentBadge status={appointment.status} />
                </div>
              ))
            ) : (
              <p className="px-6 py-10 text-center text-sm text-mist">Nenhum agendamento para hoje.</p>
            )}
          </div>
        </section>

        <section className="border border-white/[0.08] bg-ink-900">
          <div className="flex items-center justify-between border-b border-white/[0.07] px-6 py-5">
            <h2 className="font-display text-2xl text-bone">Próximos atendimentos</h2>
            <CalendarClock className="h-5 w-5 text-cream" strokeWidth={1.5} />
          </div>
          <div className="divide-y divide-white/[0.06]">
            {data?.upcoming.length ? (
              data.upcoming.map((appointment) => (
                <div key={appointment.id} className="flex items-center justify-between gap-4 px-6 py-4">
                  <div>
                    <p className="text-sm text-bone">{appointment.customer.name}</p>
                    <p className="mt-1 text-xs text-mist">{appointment.service.name}</p>
                  </div>
                  <p className="text-xs text-cream-light">{formatTime(appointment.startAt)}</p>
                </div>
              ))
            ) : (
              <p className="px-6 py-10 text-center text-sm text-mist">Nenhum atendimento futuro.</p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
