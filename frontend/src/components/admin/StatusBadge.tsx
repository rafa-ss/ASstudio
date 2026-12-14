import type { AppointmentStatus, PaymentStatus } from "../../types/domain";
import { cn } from "../../lib/cn";

const appointmentLabels: Record<AppointmentStatus, { label: string; className: string }> = {
  PENDING: { label: "Pendente", className: "border-amber-300/40 bg-amber-300/10 text-amber-200" },
  CONFIRMED: { label: "Confirmado", className: "border-emerald-300/40 bg-emerald-300/10 text-emerald-200" },
  CANCELLED: { label: "Cancelado", className: "border-red-300/40 bg-red-300/10 text-red-200" },
  COMPLETED: { label: "Concluído", className: "border-sky-300/40 bg-sky-300/10 text-sky-200" },
  NO_SHOW: { label: "Não compareceu", className: "border-zinc-300/30 bg-zinc-300/10 text-zinc-300" },
};

export function AppointmentBadge({ status }: { status: AppointmentStatus }) {
  const config = appointmentLabels[status];
  return <span className={cn("inline-flex border px-2.5 py-1 text-[0.58rem] font-semibold uppercase tracking-[0.14em]", config.className)}>{config.label}</span>;
}

export function PaymentBadge({ status }: { status: PaymentStatus }) {
  return (
    <span className={cn("inline-flex border px-2.5 py-1 text-[0.58rem] font-semibold uppercase tracking-[0.14em]", status === "PAID" ? "border-emerald-300/40 bg-emerald-300/10 text-emerald-200" : "border-white/15 bg-white/[0.04] text-mist")}>
      {status === "PAID" ? "Pago" : "Pagamento pendente"}
    </span>
  );
}
