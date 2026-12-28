import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, CalendarDays, Check, CheckCircle2, Clock3, Scissors } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { Container } from "../components/ui/Container";
import { Button, ButtonLink } from "../components/ui/Button";
import { apiGet, apiRequest, formatMoney } from "../services/api";
import { formatDate, todayISO } from "../lib/format";
import { usePublicSettings } from "../hooks/usePublicSettings";
import type { Agenda, Service } from "../types/domain";

interface CreatedAppointment {
  code: string;
  status: string;
  startAt: string;
  endAt: string;
  service: Service;
  customer: { name: string; phone: string };
}

const steps = ["Serviço", "Data e horário", "Seus dados", "Confirmação"];

function formatTime(value: string, timezone: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: timezone,
  }).format(new Date(value));
}

export function BookingPage() {
  const [searchParams] = useSearchParams();
  const bootstrap = usePublicSettings();
  const [services, setServices] = useState<Service[]>([]);
  const [serviceId, setServiceId] = useState<number | null>(null);
  const [date, setDate] = useState(todayISO());
  const [agenda, setAgenda] = useState<Agenda | null>(null);
  const [time, setTime] = useState("");
  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [created, setCreated] = useState<CreatedAppointment | null>(null);

  const service = services.find((item) => item.id === serviceId) ?? null;

  useEffect(() => {
    apiGet<{ services: Service[] }>("/public/services")
      .then((data) => {
        setServices(data.services);
        const requested = Number(searchParams.get("serviceId"));
        const initial = data.services.find((item) => item.id === requested) ?? data.services[0];
        if (initial) setServiceId(initial.id);
      })
      .catch(() => setError("Não foi possível carregar os serviços. Tente novamente."));
  }, [searchParams]);

  useEffect(() => {
    setTime("");
  }, [serviceId, date]);

  useEffect(() => {
    if (!serviceId || !date || step !== 2) return;
    let active = true;

    async function loadAvailability(showSpinner: boolean) {
      if (showSpinner) setLoadingSlots(true);
      try {
        const data = await apiGet<Agenda>(`/public/availability?serviceId=${serviceId}&date=${date}`);
        if (!active) return;
        setAgenda(data);
        setError("");
        setTime((current) =>
          current && !data.slots.some((slot) => slot.time === current && slot.status === "available") ? "" : current,
        );
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : "Erro ao consultar horários.");
      } finally {
        if (active && showSpinner) setLoadingSlots(false);
      }
    }

    void loadAvailability(true);
    const interval = window.setInterval(() => void loadAvailability(false), 30000);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [serviceId, date, step]);

  const availableSlots = useMemo(() => agenda?.slots.filter((slot) => slot.status === "available") ?? [], [agenda]);
  const selectedSlot = availableSlots.find((slot) => slot.time === time) ?? null;

  async function submit() {
    if (!serviceId || !time) return;
    setSubmitting(true);
    setError("");
    try {
      const data = await apiRequest<{ appointment: CreatedAppointment }>("/public/appointments", {
        method: "POST",
        body: {
          serviceId,
          date,
          time,
          customerName: name,
          customerPhone: phone,
          customerNotes: notes || undefined,
        },
      });
      setCreated(data.appointment);
      setStep(4);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível concluir o agendamento.");
      const refreshed = await apiGet<Agenda>(`/public/availability?serviceId=${serviceId}&date=${date}`).catch(() => null);
      if (refreshed) setAgenda(refreshed);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="relative min-h-screen overflow-hidden bg-ink pb-24 pt-32 sm:pt-40">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(212,190,162,0.09),transparent_55%)]" />
      <Container className="relative">
        <ButtonLink href="/#inicio" variant="ghost" size="md" className="!px-0">
          <ArrowLeft className="h-4 w-4" /> Voltar ao início
        </ButtonLink>

        <div className="mt-9 max-w-3xl">
          <p className="text-[0.66rem] font-semibold uppercase tracking-luxe text-cream">Agendamento online</p>
          <h1 className="mt-5 font-display text-5xl leading-[1.05] text-bone sm:text-6xl">
            Seu horário,
            <br />
            <span className="cream-text italic">do seu jeito.</span>
          </h1>
        </div>

        <div className="mt-10 grid gap-2 sm:grid-cols-4">
          {steps.map((label, index) => {
            const number = index + 1;
            const active = step === number;
            const done = step > number;
            return (
              <div key={label} className={`border px-4 py-3 ${active ? "border-cream bg-cream/10" : done ? "border-cream/30" : "border-white/10"}`}>
                <p className={`text-[0.56rem] uppercase tracking-luxe ${active || done ? "text-cream-light" : "text-mist"}`}>Etapa {number}</p>
                <p className={`mt-1 text-xs ${active ? "text-bone" : "text-mist"}`}>{label}</p>
              </div>
            );
          })}
        </div>

        {error && <p className="mt-6 border border-red-300/30 bg-red-300/[0.06] p-4 text-sm text-red-200">{error}</p>}

        {step === 1 && (
          <div className="mt-8">
            <div className="mt-5 grid gap-2 md:grid-cols-2 md:gap-6 xl:grid-cols-4">
              {services.map((item) => {
                const selected = serviceId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setServiceId(item.id)}
                    className={`group relative flex min-h-16 flex-row overflow-hidden border text-left transition-all sm:min-h-0 sm:flex-col ${
                      selected
                        ? "border-cream bg-cream/[0.08]"
                        : "border-white/[0.08] bg-ink-800 hover:border-cream/40"
                    }`}
                  >
                    <div className="relative w-[35%] shrink-0 self-stretch overflow-hidden sm:aspect-[4/3] sm:w-full">
                      {item.imageUrl ? (
                        <img src={item.imageUrl} alt={item.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-[1.2s] ease-silk group-hover:scale-105" />
                      ) : (
                        <div className="grid h-full min-h-16 place-items-center bg-ink-700">
                          <Scissors className="h-7 w-7 text-cream/40 sm:h-10 sm:w-10" strokeWidth={1.25} />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-ink-800 via-ink/20 to-transparent" />
                      <span className="absolute bottom-5 right-5 hidden h-11 w-11 place-items-center border border-cream/40 bg-ink/70 text-cream-light backdrop-blur-sm sm:grid">
                        <Scissors className="h-5 w-5" strokeWidth={1.5} />
                      </span>
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col justify-center p-2.5 sm:p-6">
                      <div className="flex items-start justify-between gap-2">
                        <h2 className="font-display text-base leading-tight text-bone sm:text-3xl">{item.name}</h2>
                        <p className="shrink-0 font-display text-sm text-cream-light sm:hidden">{formatMoney(item.priceCents)}</p>
                      </div>
                      <p className="mt-0.5 flex items-center gap-1 text-[0.48rem] uppercase tracking-[0.18em] text-mist sm:mt-2 sm:text-[0.6rem] sm:tracking-luxe">
                        {item.durationMinutes} minutos
                        {selected && <Check className="h-3 w-3 text-cream-light sm:hidden" />}
                      </p>
                      <p className="hidden flex-1 text-sm leading-relaxed text-mist sm:mt-3 sm:block">{item.description}</p>
                      <div className="mt-5 hidden items-end justify-between border-t border-white/[0.07] pt-4 sm:flex">
                        <span className="text-xs text-mist"><Clock3 className="mr-1 inline h-3.5 w-3.5" />{item.durationMinutes} min</span>
                        <span className="font-display text-2xl text-cream-light">{formatMoney(item.priceCents)}</span>
                      </div>
                      {selected && <p className="mt-4 hidden items-center gap-2 text-[0.6rem] uppercase tracking-luxe text-cream-light sm:flex"><Check className="h-3.5 w-3.5" /> Selecionado</p>}
                    </div>
                  </button>
                );
              })}
            </div>
            <div className="mt-8 flex justify-end">
              <Button size="lg" disabled={!serviceId} onClick={() => setStep(2)}>
                Escolher data e horário <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}

        {step === 2 && service && (
          <div className="mt-8 grid gap-8 lg:grid-cols-[320px_1fr]">
            <div className="h-fit border border-white/[0.08] bg-ink-900 p-6">
              <p className="text-[0.6rem] uppercase tracking-luxe text-cream">Serviço escolhido</p>
              <h2 className="mt-2 font-display text-3xl text-bone">{service.name}</h2>
              <p className="mt-2 text-sm text-mist">{service.durationMinutes} min · {formatMoney(service.priceCents)}</p>
              <label className="mt-6 block">
                <span className="text-[0.6rem] uppercase tracking-luxe text-mist">Data</span>
                <input type="date" min={todayISO()} value={date} onChange={(event) => setDate(event.target.value)} className="mt-2 w-full border border-white/15 bg-ink px-3 py-2.5 text-sm text-bone" />
              </label>
              <button type="button" onClick={() => setStep(1)} className="mt-5 text-[0.62rem] uppercase tracking-luxe text-mist hover:text-cream-light">← Trocar serviço</button>
            </div>

            <div className="border border-white/[0.08] bg-ink-900 p-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-[0.6rem] uppercase tracking-luxe text-cream">Horários disponíveis</p>
                  <h2 className="mt-2 font-display text-2xl text-bone">{formatDate(`${date}T12:00:00Z`, true)}</h2>
                </div>
                <CalendarDays className="h-5 w-5 text-cream" strokeWidth={1.5} />
              </div>
              {loadingSlots ? (
                <p className="py-12 text-center text-sm text-mist">Consultando agenda...</p>
              ) : agenda?.closed ? (
                <p className="py-12 text-center text-sm text-mist">A barbearia não abre neste dia. Escolha outra data.</p>
              ) : availableSlots.length ? (
                <div className="mt-6 grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
                  {availableSlots.map((slot) => (
                    <button key={slot.time} type="button" onClick={() => setTime(slot.time)} className={`border py-3 text-sm transition-colors ${time === slot.time ? "border-cream bg-cream text-onAccent" : "border-white/15 text-bone hover:border-cream/60"}`}>
                      {slot.time}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="py-12 text-center text-sm text-mist">Não há horários disponíveis para esta data.</p>
              )}
              {selectedSlot && agenda && (
                <p className="mt-5 border border-cream/20 bg-cream/[0.05] px-4 py-3 text-sm text-bone" aria-live="polite">
                  Atendimento das <strong className="text-cream-light">{selectedSlot.time}</strong> às{" "}
                  <strong className="text-cream-light">{formatTime(selectedSlot.endAt, agenda.timezone)}</strong>
                  {" "}· {service.durationMinutes} min. A disponibilidade considera a duração real do serviço.
                </p>
              )}
              <div className="mt-8 flex justify-between">
                <Button variant="ghost" onClick={() => setStep(1)}>Voltar</Button>
                <Button size="lg" disabled={!time} onClick={() => setStep(3)}>Informar meus dados <ArrowRight className="h-4 w-4" /></Button>
              </div>
            </div>
          </div>
        )}

        {step === 3 && service && (
          <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px]">
            <div className="border border-white/[0.08] bg-ink-900 p-6 sm:p-8">
              <h2 className="font-display text-3xl text-bone">Seus dados</h2>
              <p className="mt-2 text-sm text-mist">Sem cadastro. Usaremos o WhatsApp apenas para tratar deste atendimento.</p>
              <div className="mt-6 space-y-5">
                <label className="block">
                  <span className="text-[0.6rem] uppercase tracking-luxe text-mist">Nome</span>
                  <input value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" className="mt-2 w-full border border-white/15 bg-ink px-4 py-3 text-sm text-bone" placeholder="Como podemos chamar você?" />
                </label>
                <label className="block">
                  <span className="text-[0.6rem] uppercase tracking-luxe text-mist">WhatsApp</span>
                  <input value={phone} onChange={(event) => setPhone(event.target.value)} autoComplete="tel" inputMode="tel" className="mt-2 w-full border border-white/15 bg-ink px-4 py-3 text-sm text-bone" placeholder="(00) 00000-0000" />
                </label>
                <label className="block">
                  <span className="text-[0.6rem] uppercase tracking-luxe text-mist">Observações (opcional)</span>
                  <textarea value={notes} onChange={(event) => setNotes(event.target.value)} rows={3} className="mt-2 w-full border border-white/15 bg-ink px-4 py-3 text-sm text-bone" placeholder="Conte algo que ajude no atendimento." />
                </label>
              </div>
              <div className="mt-8 flex justify-between">
                <Button variant="ghost" onClick={() => setStep(2)}>Voltar</Button>
              </div>
            </div>

            <aside className="h-fit border border-cream/25 bg-cream/[0.05] p-6">
              <p className="text-[0.6rem] uppercase tracking-luxe text-cream">Resumo</p>
              <h2 className="mt-3 font-display text-3xl text-bone">{service.name}</h2>
              <dl className="mt-5 space-y-3 text-sm">
                <div className="flex justify-between gap-4"><dt className="text-mist">Data</dt><dd className="text-bone">{formatDate(`${date}T12:00:00Z`)}</dd></div>
                <div className="flex justify-between gap-4">
                  <dt className="text-mist">Horário</dt>
                  <dd className="text-bone">
                    {time}
                    {selectedSlot && agenda ? ` – ${formatTime(selectedSlot.endAt, agenda.timezone)}` : ""}
                  </dd>
                </div>
                <div className="flex justify-between gap-4"><dt className="text-mist">Duração</dt><dd className="text-bone">{service.durationMinutes} min</dd></div>
                <div className="flex justify-between gap-4 border-t border-white/10 pt-3"><dt className="text-mist">Total</dt><dd className="text-cream-light">{formatMoney(service.priceCents)}</dd></div>
              </dl>
              <p className="mt-5 text-xs leading-relaxed text-mist">Pagamento exclusivamente presencial.</p>
            </aside>
          </div>
        )}

        {step === 3 && (
          <div className="mt-6 flex justify-end">
            <Button size="lg" disabled={submitting || name.trim().length < 2 || phone.replace(/\D/g, "").length < 10} onClick={submit}>
              {submitting ? "Enviando pedido..." : "Solicitar agendamento"} <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        )}

        {step === 4 && created && (
          <div className="mt-8 border border-cream/30 bg-ink-900 p-8 text-center sm:p-12">
            <CheckCircle2 className="mx-auto h-12 w-12 text-cream" strokeWidth={1.25} />
            <p className="mt-6 text-[0.62rem] font-semibold uppercase tracking-luxe text-cream">Pedido recebido</p>
            <h2 className="mt-3 font-display text-4xl text-bone">Seu horário está pré-reservado.</h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-mist">
              O pedido foi enviado para a barbearia e o horário ficou bloqueado para você. Aguarde a confirmação pelo WhatsApp.
            </p>
            <div className="mx-auto mt-8 grid max-w-2xl gap-4 border border-white/[0.08] bg-ink-800 p-6 text-left sm:grid-cols-2">
              <div><p className="text-[0.58rem] uppercase tracking-luxe text-cream">Serviço</p><p className="mt-1 text-sm text-bone">{created.service.name}</p></div>
              <div><p className="text-[0.58rem] uppercase tracking-luxe text-cream">Código</p><p className="mt-1 font-mono text-xs text-bone">{created.code}</p></div>
              <div><p className="text-[0.58rem] uppercase tracking-luxe text-cream">Data</p><p className="mt-1 text-sm text-bone">{formatDate(created.startAt)}</p></div>
              <div><p className="text-[0.58rem] uppercase tracking-luxe text-cream">Horário</p><p className="mt-1 text-sm text-bone">{new Date(created.startAt).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: "America/Belem" })}</p></div>
            </div>
            {bootstrap?.settings.bookingInstructions && (
              <p className="mx-auto mt-6 max-w-xl text-sm leading-relaxed text-mist">{bootstrap.settings.bookingInstructions}</p>
            )}
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <ButtonLink to="/" variant="outline" size="lg">Voltar ao site</ButtonLink>
            </div>
          </div>
        )}

        <p className="mt-8 text-center text-xs text-mist">
          Já tem um código? Consulte o status com a barbearia pelo WhatsApp.
        </p>
      </Container>
    </section>
  );
}
