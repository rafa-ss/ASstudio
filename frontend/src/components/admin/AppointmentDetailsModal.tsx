import { useCallback, useEffect, useState } from "react";
import { CalendarClock, CreditCard, MessageCircle, RefreshCw } from "lucide-react";
import { Modal } from "./Modal";
import { AppointmentBadge, PaymentBadge } from "./StatusBadge";
import { Button } from "../ui/Button";
import { apiGet, apiRequest, formatMoney } from "../../services/api";
import { formatDate, formatDateTime, formatPhone, formatTime } from "../../lib/format";
import type { Appointment } from "../../types/domain";
import { useToast } from "./Toast";

interface Props {
  appointmentId: number | null;
  open: boolean;
  onClose: () => void;
  onChanged: () => void;
}

export function AppointmentDetailsModal({ appointmentId, open, onClose, onChanged }: Props) {
  const [appointment, setAppointment] = useState<Appointment | null>(null);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const { notify } = useToast();

  const load = useCallback(async () => {
    if (!appointmentId) return;
    setLoading(true);
    try {
      const data = await apiGet<{ appointment: Appointment }>(`/admin/appointments/${appointmentId}`);
      setAppointment(data.appointment);
      setDate(new Date(data.appointment.startAt).toLocaleDateString("en-CA", { timeZone: "America/Belem" }));
      setTime(formatTime(data.appointment.startAt));
    } catch (error) {
      notify(error instanceof Error ? error.message : "Erro ao carregar agendamento.", "error");
    } finally {
      setLoading(false);
    }
  }, [appointmentId, notify]);

  useEffect(() => {
    if (open) void load();
    else setAppointment(null);
  }, [open, load]);

  async function run(action: () => Promise<unknown>, success: string) {
    setBusy(true);
    try {
      await action();
      notify(success);
      await load();
      onChanged();
    } catch (error) {
      notify(error instanceof Error ? error.message : "Não foi possível concluir a ação.", "error");
    } finally {
      setBusy(false);
    }
  }

  async function sendWhatsApp() {
    if (!appointment) return;
    setBusy(true);
    try {
      const data = await apiGet<{ configured: boolean; message: string; url: string | null }>(
        `/admin/appointments/${appointment.id}/whatsapp`,
      );
      if (data.configured && data.url) {
        window.open(data.url, "_blank", "noopener,noreferrer");
      } else {
        await navigator.clipboard.writeText(data.message).catch(() => undefined);
        notify("WhatsApp da barbearia não configurado. A mensagem foi copiada para a área de transferência.", "error");
      }
    } catch (error) {
      notify(error instanceof Error ? error.message : "Erro ao preparar WhatsApp.", "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal open={open} title="Detalhes do agendamento" onClose={onClose} size="lg">
      {loading || !appointment ? (
        <p className="py-8 text-center text-sm text-mist">Carregando...</p>
      ) : (
        <div className="space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="font-display text-3xl text-bone">{appointment.customer.name}</p>
              <p className="mt-1 text-sm text-mist">{formatPhone(appointment.customer.phone)}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <AppointmentBadge status={appointment.status} />
              <PaymentBadge status={appointment.paymentStatus} />
            </div>
          </div>

          <div className="grid gap-4 border border-white/[0.08] bg-ink-800/60 p-5 sm:grid-cols-2">
            <div>
              <p className="text-[0.58rem] uppercase tracking-luxe text-cream">Serviço</p>
              <p className="mt-1 text-sm text-bone">{appointment.service.name}</p>
              <p className="mt-1 text-xs text-mist">{appointment.service.durationMinutes} min · {formatMoney(appointment.service.priceCents)}</p>
            </div>
            <div>
              <p className="text-[0.58rem] uppercase tracking-luxe text-cream">Horário</p>
              <p className="mt-1 text-sm text-bone">{formatDate(appointment.startAt, true)}</p>
              <p className="mt-1 text-xs text-mist">{formatTime(appointment.startAt)} — {formatTime(appointment.endAt)}</p>
            </div>
            <div className="sm:col-span-2">
              <p className="text-[0.58rem] uppercase tracking-luxe text-cream">Código</p>
              <p className="mt-1 font-mono text-xs text-mist">{appointment.code}</p>
            </div>
            {appointment.customerNotes && (
              <div className="sm:col-span-2">
                <p className="text-[0.58rem] uppercase tracking-luxe text-cream">Observação do cliente</p>
                <p className="mt-1 text-sm leading-relaxed text-mist">{appointment.customerNotes}</p>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {appointment.status === "PENDING" && (
              <Button size="md" disabled={busy} onClick={() => run(() => apiRequest(`/admin/appointments/${appointment.id}/status`, { method: "PATCH", body: { status: "CONFIRMED" } }), "Agendamento confirmado.")}>
                Confirmar
              </Button>
            )}
            {appointment.status === "CONFIRMED" && (
              <>
                <Button size="md" disabled={busy} onClick={() => run(() => apiRequest(`/admin/appointments/${appointment.id}/status`, { method: "PATCH", body: { status: "COMPLETED" } }), "Atendimento concluído.")}>
                  Concluir
                </Button>
                <Button size="md" variant="outline" disabled={busy} onClick={() => run(() => apiRequest(`/admin/appointments/${appointment.id}/status`, { method: "PATCH", body: { status: "NO_SHOW" } }), "Não comparecimento registrado.")}>
                  Não compareceu
                </Button>
              </>
            )}
            {(appointment.status === "PENDING" || appointment.status === "CONFIRMED") && (
              <Button size="md" variant="outline" disabled={busy} onClick={() => run(() => apiRequest(`/admin/appointments/${appointment.id}/status`, { method: "PATCH", body: { status: "CANCELLED", reason: "Cancelado pelo painel." } }), "Agendamento cancelado.")}>
                Cancelar
              </Button>
            )}
            <Button size="md" variant="outline" disabled={busy} onClick={() => run(() => apiRequest(`/admin/appointments/${appointment.id}/payment`, { method: "PATCH", body: { paymentStatus: appointment.paymentStatus === "PAID" ? "PENDING" : "PAID" } }), "Pagamento atualizado.")}>
              <CreditCard className="h-4 w-4" /> {appointment.paymentStatus === "PAID" ? "Marcar pendente" : "Registrar pagamento"}
            </Button>
            <Button size="md" variant="ghost" disabled={busy} onClick={sendWhatsApp}>
              <MessageCircle className="h-4 w-4" /> WhatsApp
            </Button>
          </div>

          {(appointment.status === "PENDING" || appointment.status === "CONFIRMED") && (
            <div className="border border-white/[0.08] p-5">
              <p className="flex items-center gap-2 text-[0.62rem] font-semibold uppercase tracking-luxe text-cream">
                <CalendarClock className="h-4 w-4" /> Remarcar
              </p>
              <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                <input type="date" value={date} onChange={(event) => setDate(event.target.value)} className="border border-white/15 bg-ink px-3 py-2.5 text-sm text-bone" />
                <input type="time" value={time} onChange={(event) => setTime(event.target.value)} className="border border-white/15 bg-ink px-3 py-2.5 text-sm text-bone" />
                <Button size="md" variant="outline" disabled={busy || !date || !time} onClick={() => run(() => apiRequest(`/admin/appointments/${appointment.id}/reschedule`, { method: "PATCH", body: { date, time } }), "Agendamento remarcado.")}>
                  <RefreshCw className="h-4 w-4" /> Salvar novo horário
                </Button>
              </div>
            </div>
          )}

          {appointment.events && appointment.events.length > 0 && (
            <div>
              <p className="text-[0.62rem] font-semibold uppercase tracking-luxe text-cream">Histórico</p>
              <ul className="mt-3 space-y-2">
                {appointment.events.map((event) => (
                  <li key={event.id} className="flex justify-between gap-4 border-b border-white/[0.05] pb-2 text-xs text-mist">
                    <span>{event.message || event.type}</span>
                    <span className="shrink-0">{formatDateTime(event.createdAt)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}
