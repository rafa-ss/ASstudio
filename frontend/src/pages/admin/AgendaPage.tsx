import { useCallback, useEffect, useMemo, useState } from "react";
import { Ban, CalendarDays, ChevronLeft, ChevronRight, Plus, RefreshCw } from "lucide-react";
import { apiGet, apiRequest } from "../../services/api";
import type { Agenda, Appointment, Service } from "../../types/domain";
import { AppointmentDetailsModal } from "../../components/admin/AppointmentDetailsModal";
import { AppointmentBadge } from "../../components/admin/StatusBadge";
import { Modal } from "../../components/admin/Modal";
import { Button } from "../../components/ui/Button";
import { useToast } from "../../components/admin/Toast";
import { formatTime, todayISO } from "../../lib/format";
import { useAdminRealtime } from "../../hooks/useAdminRealtime";
import { cn } from "../../lib/cn";

type View = "day" | "week" | "month";

function addDays(date: string, amount: number) {
  const value = new Date(`${date}T12:00:00Z`);
  value.setUTCDate(value.getUTCDate() + amount);
  return value.toISOString().slice(0, 10);
}

function startOfWeek(date: string) {
  const weekday = (new Date(`${date}T12:00:00Z`).getUTCDay() + 6) % 7;
  return addDays(date, -weekday);
}

function startOfMonth(date: string) {
  return `${date.slice(0, 7)}-01`;
}

function monthDays(date: string) {
  const first = startOfMonth(date);
  const offset = (new Date(`${first}T12:00:00Z`).getUTCDay() + 6) % 7;
  const start = addDays(first, -offset);
  return Array.from({ length: 42 }, (_, index) => addDays(start, index));
}

function dateKey(value: string) {
  return new Date(value).toLocaleDateString("en-CA", { timeZone: "America/Belem" });
}

function belemToISO(date: string, time: string) {
  return new Date(`${date}T${time}:00-03:00`).toISOString();
}

const statusStyles = {
  available: "border-emerald-300/30 bg-emerald-300/[0.06] hover:border-emerald-200/70 hover:bg-emerald-300/[0.12]",
  booked: "border-red-300/35 bg-red-300/[0.08] hover:border-red-200/70",
  blocked: "border-white/10 bg-white/[0.025] text-mist",
  past: "border-white/[0.05] bg-transparent text-mist/50",
};

export function AgendaPage() {
  const [view, setView] = useState<View>("day");
  const [date, setDate] = useState(todayISO());
  const [services, setServices] = useState<Service[]>([]);
  const [serviceId, setServiceId] = useState<number | "all" | null>(null);
  const [agenda, setAgenda] = useState<Agenda | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [blockOpen, setBlockOpen] = useState(false);
  const [booking, setBooking] = useState({
    date: todayISO(),
    serviceId: 0,
    time: "",
    name: "",
    phone: "",
    notes: "",
  });
  const [bookingAgenda, setBookingAgenda] = useState<Agenda | null>(null);
  const [loadedBookingKey, setLoadedBookingKey] = useState("");
  const [block, setBlock] = useState({ startDate: date, startTime: "12:00", endDate: date, endTime: "13:00", reason: "" });
  const [saving, setSaving] = useState(false);
  const { notify } = useToast();

  const load = useCallback(async () => {
    if (!serviceId) return;
    setLoading(true);
    try {
      if (view === "day" && serviceId !== "all") {
        const data = await apiGet<Agenda>(`/admin/agenda?date=${date}&serviceId=${serviceId}`);
        setAgenda(data);
      } else {
        const from = view === "day" ? date : view === "week" ? startOfWeek(date) : monthDays(date)[0];
        const to = view === "day" ? date : view === "week" ? addDays(startOfWeek(date), 6) : monthDays(date)[41];
        const data = await apiGet<{ appointments: Appointment[] }>(`/admin/appointments?from=${from}&to=${to}`);
        setAppointments(data.appointments);
        if (view === "day") setAgenda(null);
      }
    } catch (error) {
      notify(error instanceof Error ? error.message : "Erro ao carregar agenda.", "error");
    } finally {
      setLoading(false);
    }
  }, [date, serviceId, view, notify]);

  useEffect(() => {
    apiGet<{ services: Service[] }>("/admin/services")
      .then((data) => {
        setServices(data.services);
        setServiceId((current) => current ?? data.services[0]?.id ?? null);
      })
      .catch((error) => notify(error.message, "error"));
  }, [notify]);

  useEffect(() => {
    void load();
  }, [load]);

  const bookingQueryKey = `${booking.date}:${booking.serviceId}`;
  const loadingBookingSlots = bookingOpen && booking.serviceId > 0 && loadedBookingKey !== bookingQueryKey;

  useEffect(() => {
    if (!bookingOpen || !booking.serviceId || !booking.date) return;
    let active = true;
    const requestKey = `${booking.date}:${booking.serviceId}`;

    apiGet<Agenda>(`/admin/agenda?date=${booking.date}&serviceId=${booking.serviceId}`)
      .then((data) => {
        if (!active) return;
        setBookingAgenda(data);
        setLoadedBookingKey(requestKey);
        setBooking((current) =>
          current.time && !data.slots.some((slot) => slot.status === "available" && slot.time === current.time)
            ? { ...current, time: "" }
            : current,
        );
      })
      .catch((error) => {
        if (!active) return;
        setLoadedBookingKey(requestKey);
        notify(error instanceof Error ? error.message : "Erro ao consultar horários.", "error");
      });

    return () => {
      active = false;
    };
  }, [bookingOpen, booking.date, booking.serviceId, notify]);

  useAdminRealtime(useCallback(() => void load(), [load]));

  const grouped = useMemo(() => {
    const map = new Map<string, Appointment[]>();
    for (const appointment of appointments) {
      const key = dateKey(appointment.startAt);
      map.set(key, [...(map.get(key) ?? []), appointment]);
    }
    return map;
  }, [appointments]);

  function move(direction: -1 | 1) {
    if (view === "day") setDate((current) => addDays(current, direction));
    else if (view === "week") setDate((current) => addDays(current, direction * 7));
    else {
      const base = new Date(`${startOfMonth(date)}T12:00:00Z`);
      base.setUTCMonth(base.getUTCMonth() + direction);
      setDate(base.toISOString().slice(0, 10));
    }
  }

  function openBooking(preselectedTime = "") {
    const activeServiceId =
      services.find((service) => service.id === serviceId && service.active)?.id ??
      services.find((service) => service.active)?.id ??
      0;
    setBooking({
      date,
      serviceId: activeServiceId,
      time: preselectedTime,
      name: "",
      phone: "",
      notes: "",
    });
    setBookingAgenda(null);
    setLoadedBookingKey("");
    setBookingOpen(true);
  }

  async function saveBooking() {
    if (!booking.serviceId || !booking.date || !booking.time) return;
    setSaving(true);
    try {
      await apiRequest("/admin/appointments", {
        method: "POST",
        body: {
          serviceId: booking.serviceId,
          date: booking.date,
          time: booking.time,
          customerName: booking.name,
          customerPhone: booking.phone,
          customerNotes: booking.notes || undefined,
        },
      });
      notify("Agendamento criado com sucesso.");
      setBookingOpen(false);
      setDate(booking.date);
      setServiceId(booking.serviceId);
      setView("day");
      setBooking({ date: booking.date, serviceId: booking.serviceId, time: "", name: "", phone: "", notes: "" });
      await load();
    } catch (error) {
      notify(error instanceof Error ? error.message : "Erro ao criar agendamento.", "error");
      setBookingAgenda(null);
      setLoadedBookingKey("");
      setBooking((current) => ({ ...current, time: "" }));
    } finally {
      setSaving(false);
    }
  }

  async function saveBlock() {
    setSaving(true);
    try {
      await apiRequest("/admin/blocked-periods", {
        method: "POST",
        body: {
          startAt: belemToISO(block.startDate, block.startTime),
          endAt: belemToISO(block.endDate, block.endTime),
          reason: block.reason || undefined,
        },
      });
      notify("Bloqueio registrado.");
      setBlockOpen(false);
      await load();
    } catch (error) {
      notify(error instanceof Error ? error.message : "Erro ao criar bloqueio.", "error");
    } finally {
      setSaving(false);
    }
  }

  const counts = {
    available: agenda?.slots.filter((slot) => slot.status === "available").length ?? 0,
    booked: agenda?.slots.filter((slot) => slot.status === "booked").length ?? 0,
    blocked: agenda?.slots.filter((slot) => slot.status === "blocked").length ?? 0,
    past: agenda?.slots.filter((slot) => slot.status === "past").length ?? 0,
  };

  const availableBookingSlots = bookingAgenda?.slots.filter((slot) => slot.status === "available") ?? [];
  const activeServices = services.filter((service) => service.active);

  return (
    <div className="space-y-7">
      <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <p className="text-[0.62rem] font-semibold uppercase tracking-luxe text-cream">Gestão de horários</p>
          <h1 className="mt-2 font-display text-4xl text-bone">Agenda</h1>
          <p className="mt-2 text-sm text-mist">Disponibilidade calculada pela duração do serviço, pausas, bloqueios e reservas.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="md" variant="outline" onClick={() => setBlockOpen(true)}>
            <Ban className="h-4 w-4" /> Bloquear horário
          </Button>
          <Button size="md" disabled={!services.some((service) => service.active)} onClick={() => openBooking()}>
            <Plus className="h-4 w-4" /> Novo agendamento
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-4 border border-white/[0.08] bg-ink-900 p-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {( ["day", "week", "month"] as View[] ).map((item) => (
            <button key={item} type="button" onClick={() => setView(item)} className={cn("border px-4 py-2 text-[0.62rem] font-semibold uppercase tracking-luxe transition-colors", view === item ? "border-cream bg-cream text-onAccent" : "border-white/15 text-mist hover:border-cream/50 hover:text-bone")}>
              {item === "day" ? "Dia" : item === "week" ? "Semana" : "Mês"}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => move(-1)} className="grid h-10 w-10 place-items-center border border-white/15 text-mist hover:border-cream/50 hover:text-bone" aria-label="Período anterior">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <input type="date" value={date} onChange={(event) => setDate(event.target.value)} className="h-10 border border-white/15 bg-ink px-3 text-sm text-bone" />
          <button type="button" onClick={() => move(1)} className="grid h-10 w-10 place-items-center border border-white/15 text-mist hover:border-cream/50 hover:text-bone" aria-label="Próximo período">
            <ChevronRight className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => setDate(todayISO())} className="h-10 border border-white/15 px-4 text-[0.62rem] uppercase tracking-luxe text-mist hover:border-cream/50 hover:text-bone">
            Hoje
          </button>
          <button type="button" onClick={() => void load()} className="grid h-10 w-10 place-items-center border border-white/15 text-mist hover:border-cream/50 hover:text-bone" aria-label="Atualizar agenda">
            <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
          </button>
        </div>
        {view === "day" && (
          <label className="flex items-center gap-3 text-xs text-mist">
            Serviço
            <select
              value={serviceId ?? ""}
              onChange={(event) => setServiceId(event.target.value === "all" ? "all" : Number(event.target.value))}
              className="h-10 min-w-44 border border-white/15 bg-ink px-3 text-sm text-bone"
            >
              <option value="all">Todos os serviços</option>
              {services.map((service) => (
                <option key={service.id} value={service.id}>{service.name} · {service.durationMinutes} min</option>
              ))}
            </select>
          </label>
        )}
      </div>

      {view === "day" && serviceId === "all" && (
        <div className="border border-white/[0.08] bg-ink-900">
          <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] px-5 py-4">
            <div>
              <p className="text-[0.58rem] uppercase tracking-luxe text-cream">Todos os serviços</p>
              <h2 className="mt-1 font-display text-2xl text-bone">Agendamentos do dia</h2>
            </div>
            <p className="text-xs text-mist">{loading ? "Carregando..." : `${appointments.length} registro(s)`}</p>
          </div>
          <div className="divide-y divide-white/[0.06]">
            {appointments.map((appointment) => (
              <button
                key={appointment.id}
                type="button"
                onClick={() => setSelectedId(appointment.id)}
                className="flex w-full flex-col gap-3 px-5 py-4 text-left transition-colors hover:bg-white/[0.025] sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-display text-2xl text-bone">
                    {formatTime(appointment.startAt)} — {formatTime(appointment.endAt)}
                  </p>
                  <p className="mt-1 text-sm text-bone">{appointment.customer.name}</p>
                  <p className="mt-1 text-xs text-mist">{appointment.service.name}</p>
                </div>
                <AppointmentBadge status={appointment.status} />
              </button>
            ))}
            {!appointments.length && !loading && (
              <p className="px-5 py-12 text-center text-sm text-mist">Nenhum agendamento nesta data.</p>
            )}
          </div>
        </div>
      )}

      {view === "day" && serviceId !== "all" && (
        <>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {[
              { label: "Disponíveis", value: counts.available, className: "text-emerald-200" },
              { label: "Ocupados", value: counts.booked, className: "text-red-200" },
              { label: "Bloqueados/pausa", value: counts.blocked, className: "text-mist" },
              { label: "Passados", value: counts.past, className: "text-mist/60" },
            ].map((item) => (
              <div key={item.label} className="border border-white/[0.08] bg-ink-900 p-4">
                <p className="text-[0.56rem] uppercase tracking-luxe text-mist">{item.label}</p>
                <p className={cn("mt-2 font-display text-3xl", item.className)}>{item.value}</p>
              </div>
            ))}
          </div>

          {agenda?.closed ? (
            <p className="border border-white/[0.08] bg-ink-900 p-10 text-center text-sm text-mist">A barbearia não abre neste dia.</p>
          ) : agenda?.outsideWindow ? (
            <p className="border border-white/[0.08] bg-ink-900 p-10 text-center text-sm text-mist">Esta data está fora do limite de agendamento futuro.</p>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
              {agenda?.slots.map((slot) => (
                <button
                  key={slot.time}
                  type="button"
                  disabled={slot.status === "blocked" || slot.status === "past"}
                  onClick={() => {
                    if (slot.status === "available") {
                      openBooking(slot.time);
                    } else if (slot.appointment) {
                      setSelectedId(slot.appointment.id);
                    }
                  }}
                  className={cn("min-h-24 border p-3 text-left transition-colors", statusStyles[slot.status])}
                  title={slot.reason}
                >
                  <span className="flex items-center justify-between">
                    <span className="font-display text-2xl text-bone">{slot.time}</span>
                    <span className={cn("h-2 w-2 rounded-full", slot.status === "available" ? "bg-emerald-300" : slot.status === "booked" ? "bg-red-300" : "bg-mist/50")} />
                  </span>
                  <span className="mt-2 block text-[0.55rem] uppercase tracking-[0.14em]">
                    {slot.status === "available" ? "Disponível" : slot.status === "booked" ? "Ocupado" : slot.status === "blocked" ? "Bloqueado" : "Passado"}
                  </span>
                  {slot.appointment && <span className="mt-1 block truncate text-xs text-bone/80">{slot.appointment.customerName}</span>}
                </button>
              ))}
            </div>
          )}
        </>
      )}

      {view === "week" && (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-7">
          {Array.from({ length: 7 }, (_, index) => addDays(startOfWeek(date), index)).map((day) => {
            const items = grouped.get(day) ?? [];
            return (
              <button key={day} type="button" onClick={() => { setDate(day); setView("day"); }} className={cn("min-h-44 border p-4 text-left transition-colors hover:border-cream/50", day === todayISO() ? "border-cream/50 bg-cream/[0.06]" : "border-white/[0.08] bg-ink-900")}>
                <p className="text-[0.58rem] uppercase tracking-luxe text-cream">{new Date(`${day}T12:00:00Z`).toLocaleDateString("pt-BR", { weekday: "short", timeZone: "UTC" })}</p>
                <p className="mt-1 font-display text-3xl text-bone">{day.slice(8, 10)}</p>
                <p className="mt-4 text-xs text-mist">{items.length} agendamento(s)</p>
                <div className="mt-2 space-y-1">
                  {items.slice(0, 3).map((item) => (
                    <p key={item.id} className="truncate text-xs text-bone/80">{formatTime(item.startAt)} · {item.customer.name}</p>
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {view === "month" && (
        <div>
          <p className="mb-4 font-display text-2xl capitalize text-bone">
            {new Date(`${startOfMonth(date)}T12:00:00Z`).toLocaleDateString("pt-BR", { month: "long", year: "numeric", timeZone: "UTC" })}
          </p>
          <div className="grid grid-cols-7 gap-1 text-center text-[0.55rem] uppercase tracking-luxe text-mist">
            {["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"].map((day) => <span key={day} className="py-2">{day}</span>)}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {monthDays(date).map((day) => {
              const items = grouped.get(day) ?? [];
              const currentMonth = day.slice(0, 7) === date.slice(0, 7);
              return (
                <button key={day} type="button" onClick={() => { setDate(day); setView("day"); }} className={cn("min-h-24 border p-2 text-left transition-colors hover:border-cream/50", day === todayISO() ? "border-cream/60 bg-cream/[0.07]" : "border-white/[0.07] bg-ink-900", !currentMonth && "opacity-35")}>
                  <span className="text-xs text-bone">{day.slice(8, 10)}</span>
                  {items.length > 0 && <span className="mt-2 block text-[0.58rem] text-cream-light">{items.length} agend.</span>}
                  <div className="mt-1 space-y-0.5">
                    {items.slice(0, 2).map((item) => <p key={item.id} className="truncate text-[0.55rem] text-mist">{formatTime(item.startAt)} {item.customer.name}</p>)}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <AppointmentDetailsModal appointmentId={selectedId} open={selectedId !== null} onClose={() => setSelectedId(null)} onChanged={() => void load()} />

      <Modal open={bookingOpen} title="Novo agendamento" onClose={() => setBookingOpen(false)}>
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-[0.6rem] uppercase tracking-luxe text-mist">Data</span>
              <input
                type="date"
                min={todayISO()}
                value={booking.date}
                onChange={(event) => {
                  setBookingAgenda(null);
                  setLoadedBookingKey("");
                  setBooking((current) => ({ ...current, date: event.target.value, time: "" }));
                }}
                className="mt-2 w-full border border-white/15 bg-ink px-3 py-2.5 text-sm text-bone"
              />
            </label>
            <label className="block">
              <span className="text-[0.6rem] uppercase tracking-luxe text-mist">Serviço</span>
              <select
                value={booking.serviceId || ""}
                onChange={(event) => {
                  setBookingAgenda(null);
                  setLoadedBookingKey("");
                  setBooking((current) => ({ ...current, serviceId: Number(event.target.value), time: "" }));
                }}
                className="mt-2 w-full border border-white/15 bg-ink px-3 py-2.5 text-sm text-bone"
              >
                {activeServices.map((service) => (
                  <option key={service.id} value={service.id}>
                    {service.name} · {service.durationMinutes} min
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="block">
            <span className="text-[0.6rem] uppercase tracking-luxe text-mist">Horário disponível</span>
            <select
              value={booking.time}
              disabled={loadingBookingSlots || !booking.serviceId}
              onChange={(event) => setBooking((current) => ({ ...current, time: event.target.value }))}
              className="mt-2 w-full border border-white/15 bg-ink px-3 py-2.5 text-sm text-bone disabled:opacity-60"
            >
              <option value="">
                {loadingBookingSlots
                  ? "Consultando horários..."
                  : availableBookingSlots.length
                    ? "Selecione um horário"
                    : "Nenhum horário disponível"}
              </option>
              {availableBookingSlots.map((slot) => (
                <option key={slot.time} value={slot.time}>
                  {slot.time} – {formatTime(slot.endAt)}
                </option>
              ))}
            </select>
          </label>

          {bookingAgenda?.closed && <p className="text-xs text-mist">A barbearia não abre neste dia.</p>}
          {bookingAgenda?.outsideWindow && <p className="text-xs text-mist">Esta data está fora do limite de agendamento futuro.</p>}

          <label className="block">
            <span className="text-[0.6rem] uppercase tracking-luxe text-mist">Nome do cliente</span>
            <input value={booking.name} onChange={(event) => setBooking((current) => ({ ...current, name: event.target.value }))} className="mt-2 w-full border border-white/15 bg-ink px-3 py-2.5 text-sm text-bone" />
          </label>
          <label className="block">
            <span className="text-[0.6rem] uppercase tracking-luxe text-mist">WhatsApp</span>
            <input value={booking.phone} onChange={(event) => setBooking((current) => ({ ...current, phone: event.target.value }))} placeholder="(00) 00000-0000" className="mt-2 w-full border border-white/15 bg-ink px-3 py-2.5 text-sm text-bone" />
          </label>
          <label className="block">
            <span className="text-[0.6rem] uppercase tracking-luxe text-mist">Observações</span>
            <textarea value={booking.notes} onChange={(event) => setBooking((current) => ({ ...current, notes: event.target.value }))} rows={3} className="mt-2 w-full border border-white/15 bg-ink px-3 py-2.5 text-sm text-bone" />
          </label>
          <Button
            className="w-full"
            disabled={
              saving ||
              loadingBookingSlots ||
              !booking.serviceId ||
              !booking.time ||
              !availableBookingSlots.some((slot) => slot.time === booking.time) ||
              booking.name.trim().length < 2 ||
              booking.phone.replace(/\D/g, "").length < 10
            }
            onClick={saveBooking}
          >
            {saving ? "Salvando..." : "Criar agendamento"}
          </Button>
        </div>
      </Modal>

      <Modal open={blockOpen} title="Bloquear horário" onClose={() => setBlockOpen(false)}>
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-[0.6rem] uppercase tracking-luxe text-mist">Data inicial</span>
              <input type="date" value={block.startDate} onChange={(event) => setBlock((current) => ({ ...current, startDate: event.target.value }))} className="mt-2 w-full border border-white/15 bg-ink px-3 py-2.5 text-sm text-bone" />
            </label>
            <label className="block">
              <span className="text-[0.6rem] uppercase tracking-luxe text-mist">Hora inicial</span>
              <input type="time" value={block.startTime} onChange={(event) => setBlock((current) => ({ ...current, startTime: event.target.value }))} className="mt-2 w-full border border-white/15 bg-ink px-3 py-2.5 text-sm text-bone" />
            </label>
            <label className="block">
              <span className="text-[0.6rem] uppercase tracking-luxe text-mist">Data final</span>
              <input type="date" value={block.endDate} onChange={(event) => setBlock((current) => ({ ...current, endDate: event.target.value }))} className="mt-2 w-full border border-white/15 bg-ink px-3 py-2.5 text-sm text-bone" />
            </label>
            <label className="block">
              <span className="text-[0.6rem] uppercase tracking-luxe text-mist">Hora final</span>
              <input type="time" value={block.endTime} onChange={(event) => setBlock((current) => ({ ...current, endTime: event.target.value }))} className="mt-2 w-full border border-white/15 bg-ink px-3 py-2.5 text-sm text-bone" />
            </label>
          </div>
          <label className="block">
            <span className="text-[0.6rem] uppercase tracking-luxe text-mist">Motivo</span>
            <input value={block.reason} onChange={(event) => setBlock((current) => ({ ...current, reason: event.target.value }))} placeholder="Almoço, folga, compromisso..." className="mt-2 w-full border border-white/15 bg-ink px-3 py-2.5 text-sm text-bone" />
          </label>
          <Button className="w-full" disabled={saving} onClick={saveBlock}>
            <CalendarDays className="h-4 w-4" /> {saving ? "Salvando..." : "Salvar bloqueio"}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
