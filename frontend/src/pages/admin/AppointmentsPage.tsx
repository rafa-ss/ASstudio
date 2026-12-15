import { useCallback, useEffect, useState } from "react";
import { Search, Trash2 } from "lucide-react";
import { apiGet, apiRequest } from "../../services/api";
import type { Appointment, AppointmentStatus } from "../../types/domain";
import { AppointmentBadge, PaymentBadge } from "../../components/admin/StatusBadge";
import { AppointmentDetailsModal } from "../../components/admin/AppointmentDetailsModal";
import { formatDate, formatPhone, formatTime, todayISO } from "../../lib/format";
import { useAdminRealtime } from "../../hooks/useAdminRealtime";
import { useToast } from "../../components/admin/Toast";

function addDays(date: string, amount: number) {
  const value = new Date(`${date}T12:00:00Z`);
  value.setUTCDate(value.getUTCDate() + amount);
  return value.toISOString().slice(0, 10);
}

export function AppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [from, setFrom] = useState(todayISO());
  const [to, setTo] = useState(addDays(todayISO(), 30));
  const [status, setStatus] = useState("");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [clearing, setClearing] = useState(false);
  const { notify } = useToast();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ from, to });
      if (status) params.set("status", status);
      const data = await apiGet<{ appointments: Appointment[] }>(`/admin/appointments?${params}`);
      setAppointments(data.appointments);
    } finally {
      setLoading(false);
    }
  }, [from, to, status]);

  useEffect(() => {
    void load();
  }, [load]);

  useAdminRealtime(useCallback(() => void load(), [load]));

  async function clearAppointments() {
    if (!window.confirm("Apagar TODOS os agendamentos? Essa ação não pode ser desfeita.")) return;
    if (!window.confirm("Confirmação final: todos os horários e históricos serão removidos.")) return;

    setClearing(true);
    try {
      const result = await apiRequest<{ deleted: number }>("/admin/appointments", { method: "DELETE" });
      setAppointments([]);
      notify(`${result.deleted} agendamento(s) apagado(s).`);
    } catch (error) {
      notify(error instanceof Error ? error.message : "Erro ao apagar agendamentos.", "error");
    } finally {
      setClearing(false);
    }
  }

  return (
    <div className="space-y-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-[0.62rem] font-semibold uppercase tracking-luxe text-cream">Gestão</p>
          <h1 className="mt-2 font-display text-4xl text-bone">Agendamentos</h1>
          <p className="mt-2 text-sm text-mist">Confirme, remarque, conclua e registre pagamentos presenciais.</p>
        </div>
        <button
          type="button"
          disabled={clearing}
          onClick={() => void clearAppointments()}
          className="flex items-center justify-center gap-2 border border-red-300/40 px-4 py-2.5 text-[0.62rem] font-semibold uppercase tracking-luxe text-red-200 transition-colors hover:border-red-300 hover:bg-red-300/10 disabled:opacity-50"
        >
          <Trash2 className="h-4 w-4" /> {clearing ? "Apagando..." : "Limpar agendamentos"}
        </button>
      </div>

      <div className="flex flex-col gap-3 border border-white/[0.08] bg-ink-900 p-4 md:flex-row md:items-end">
        <label className="text-xs text-mist">
          De
          <input type="date" value={from} onChange={(event) => setFrom(event.target.value)} className="mt-1 block h-10 border border-white/15 bg-ink px-3 text-sm text-bone" />
        </label>
        <label className="text-xs text-mist">
          Até
          <input type="date" value={to} onChange={(event) => setTo(event.target.value)} className="mt-1 block h-10 border border-white/15 bg-ink px-3 text-sm text-bone" />
        </label>
        <label className="text-xs text-mist">
          Status
          <select value={status} onChange={(event) => setStatus(event.target.value)} className="mt-1 block h-10 min-w-44 border border-white/15 bg-ink px-3 text-sm text-bone">
            <option value="">Todos</option>
            {(["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED", "NO_SHOW"] as AppointmentStatus[]).map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </label>
        <p className="pb-2 text-xs text-mist md:ml-auto">{loading ? "Carregando..." : `${appointments.length} registro(s)`}</p>
      </div>

      <div className="overflow-x-auto border border-white/[0.08] bg-ink-900">
        <table className="w-full min-w-[820px] text-left">
          <thead className="border-b border-white/[0.08] text-[0.58rem] uppercase tracking-luxe text-mist">
            <tr>
              <th className="px-5 py-4 font-medium">Data/hora</th>
              <th className="px-5 py-4 font-medium">Cliente</th>
              <th className="px-5 py-4 font-medium">Serviço</th>
              <th className="px-5 py-4 font-medium">Status</th>
              <th className="px-5 py-4 font-medium">Pagamento</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.06]">
            {appointments.map((appointment) => (
              <tr key={appointment.id} onClick={() => setSelectedId(appointment.id)} className="cursor-pointer transition-colors hover:bg-white/[0.025]">
                <td className="px-5 py-4">
                  <p className="text-sm text-bone">{formatDate(appointment.startAt)}</p>
                  <p className="mt-1 text-xs text-cream-light">{formatTime(appointment.startAt)} — {formatTime(appointment.endAt)}</p>
                </td>
                <td className="px-5 py-4">
                  <p className="text-sm text-bone">{appointment.customer.name}</p>
                  <p className="mt-1 text-xs text-mist">{formatPhone(appointment.customer.phone)}</p>
                </td>
                <td className="px-5 py-4 text-sm text-mist">{appointment.service.name}</td>
                <td className="px-5 py-4"><AppointmentBadge status={appointment.status} /></td>
                <td className="px-5 py-4"><PaymentBadge status={appointment.paymentStatus} /></td>
              </tr>
            ))}
            {!appointments.length && !loading && (
              <tr>
                <td colSpan={5} className="px-5 py-12 text-center text-sm text-mist">
                  <Search className="mx-auto mb-3 h-5 w-5 text-cream/60" /> Nenhum agendamento no período.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <AppointmentDetailsModal appointmentId={selectedId} open={selectedId !== null} onClose={() => setSelectedId(null)} onChanged={() => void load()} />
    </div>
  );
}
