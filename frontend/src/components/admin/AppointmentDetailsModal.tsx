import { useCallback, useEffect, useState } from "react";
import { MessageCircle } from "lucide-react";
import { Modal } from "./Modal";
import { AppointmentBadge } from "./StatusBadge";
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
  const { notify } = useToast();

  const load = useCallback(async (silent = false) => {
    if (!appointmentId) return;
    if (!silent) setLoading(true);
    try {
      const data = await apiGet<{ appointment: Appointment }>(`/admin/appointments/${appointmentId}`);
      setAppointment(data.appointment);
    } catch (error) {
      notify(error instanceof Error ? error.message : "Erro ao carregar agendamento.", "error");
    } finally {
      if (!silent) setLoading(false);
    }
  }, [appointmentId, notify]);

  useEffect(() => {
    if (!open) {
      setAppointment(null);
      return;
    }

    void load();
    // Mantém o status correto mesmo com o detalhe aberto no momento em que
    // o atendimento termina e é concluído automaticamente.
    const timer = window.setInterval(() => void load(true), 30_000);
    return () => window.clearInterval(timer);
  }, [open, load]);

  async function run(action: () => Promise<unknown>, success: string) {
    setBusy(true);
    try {
      await action();
      notify(success);
      await load(true);
      onChanged();
    } catch (error) {
      notify(error instanceof Error ? error.message : "Não foi possível concluir a ação.", "error");
    } finally {
      setBusy(false);
    }
  }

  async function confirmAndOpenWhatsApp() {
    if (!appointment) return;

    // A janela é reservada no clique para o navegador não bloqueá-la depois
    // das chamadas à API. Ela será direcionada à conversa do cliente.
    const popup = window.open("about:blank", "_blank");
    if (popup) popup.opener = null;

    setBusy(true);
    try {
      await apiRequest(`/admin/appointments/${appointment.id}/status`, {
        method: "PATCH",
        body: { status: "CONFIRMED" },
      });
    } catch (error) {
      if (popup && !popup.closed) popup.close();
      notify(error instanceof Error ? error.message : "Não foi possível confirmar o agendamento.", "error");
      setBusy(false);
      return;
    }

    try {
      const data = await apiGet<{ configured: boolean; message: string; url: string | null }>(
        `/admin/appointments/${appointment.id}/whatsapp`,
      );
      if (!data.url) throw new Error("O cliente não possui um telefone válido para WhatsApp.");

      if (popup && !popup.closed) popup.location.replace(data.url);
      else window.location.assign(data.url);

      notify("Agendamento confirmado. Envie a mensagem pronta no WhatsApp.");
      await load(true);
      onChanged();
    } catch (error) {
      if (popup && !popup.closed) popup.close();
      notify(
        error instanceof Error
          ? `Agendamento confirmado, mas o WhatsApp não foi aberto: ${error.message}`
          : "Agendamento confirmado, mas não foi possível abrir o WhatsApp.",
        "error",
      );
      await load(true);
      onChanged();
    } finally {
      setBusy(false);
    }
  }

  const canCorrectCompletion = appointment?.status === "COMPLETED";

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
            <AppointmentBadge status={appointment.status} />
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
              <Button size="md" disabled={busy} onClick={confirmAndOpenWhatsApp}>
                <MessageCircle className="h-4 w-4" /> Confirmar e abrir WhatsApp
              </Button>
            )}
            {appointment.status === "CONFIRMED" && (
              <Button
                size="md"
                disabled={busy}
                onClick={() => run(
                  () => apiRequest(`/admin/appointments/${appointment.id}/status`, {
                    method: "PATCH",
                    body: { status: "COMPLETED" },
                  }),
                  "Atendimento concluído.",
                )}
              >
                Concluir
              </Button>
            )}
            {(appointment.status === "PENDING" || appointment.status === "CONFIRMED" || canCorrectCompletion) && (
              <>
                <Button
                  size="md"
                  variant="outline"
                  disabled={busy}
                  onClick={() => run(
                    () => apiRequest(`/admin/appointments/${appointment.id}/status`, {
                      method: "PATCH",
                      body: { status: "NO_SHOW", reason: "Cliente não compareceu ao atendimento." },
                    }),
                    "Não comparecimento registrado.",
                  )}
                >
                  Não compareceu
                </Button>
                <Button
                  size="md"
                  variant="outline"
                  disabled={busy}
                  onClick={() => run(
                    () => apiRequest(`/admin/appointments/${appointment.id}/status`, {
                      method: "PATCH",
                      body: { status: "CANCELLED", reason: "Cancelado pelo painel." },
                    }),
                    "Agendamento cancelado.",
                  )}
                >
                  Cancelar
                </Button>
              </>
            )}
          </div>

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