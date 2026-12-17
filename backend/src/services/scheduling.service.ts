import { AppointmentStatus, Prisma } from "@prisma/client";
import { DateTime } from "luxon";
import { prisma } from "../lib/prisma";
import { badRequest, conflict, notFound } from "../lib/http-error";
import { getBusinessHours, settingNumber } from "./settings.service";

const OCCUPYING_STATUSES: AppointmentStatus[] = [AppointmentStatus.PENDING, AppointmentStatus.CONFIRMED];
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

type Database = PrismaClientLike | Prisma.TransactionClient;
type PrismaClientLike = typeof prisma;

export type SlotStatus = "available" | "booked" | "blocked" | "past";

export interface AgendaSlot {
  time: string;
  startAt: string;
  endAt: string;
  status: SlotStatus;
  reason?: string;
  appointment?: {
    id: number;
    code: string;
    status: AppointmentStatus;
    customerName: string;
    serviceName: string;
    paymentStatus: string;
  };
}

interface BuildAgendaInput {
  date: string;
  serviceId: number;
  includeUnavailable: boolean;
  excludeAppointmentId?: number;
  db?: Database;
}

function toMinutes(time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

function overlaps(startA: number, endA: number, startB: number, endB: number) {
  return startA < endB && endA > startB;
}

function validDate(value: string, zone: string) {
  if (!DATE_PATTERN.test(value)) throw badRequest("Data inválida. Use o formato AAAA-MM-DD.");
  const parsed = DateTime.fromISO(value, { zone });
  if (!parsed.isValid) throw badRequest("Data inválida.");
  return parsed;
}

export async function buildAgenda(input: BuildAgendaInput) {
  const db = input.db ?? prisma;
  const settings = await getSettingsFrom(db);
  const zone = settings.timezone || "America/Belem";
  const day = validDate(input.date, zone);
  const interval = Math.max(5, settingNumber(settings, "slot_interval_minutes", 30));
  const minAdvance = Math.max(0, settingNumber(settings, "min_advance_minutes", 60));
  const maxAdvanceDays = Math.max(1, settingNumber(settings, "max_advance_days", 30));

  const service = await db.service.findUnique({ where: { id: input.serviceId } });
  if (!service || !service.active) throw notFound("Serviço não encontrado ou indisponível.");

  const hours = await db.businessHour.findMany({ orderBy: { weekday: "asc" } });
  const weekday = day.weekday % 7;
  const businessHour = hours.find((item) => item.weekday === weekday);

  const empty = {
    date: input.date,
    timezone: zone,
    service: {
      id: service.id,
      name: service.name,
      durationMinutes: service.durationMinutes,
      priceCents: service.priceCents,
    },
    closed: !businessHour?.isOpen,
    outsideWindow: false,
    slots: [] as AgendaSlot[],
  };

  if (!businessHour?.isOpen) return empty;

  const now = DateTime.utc();
  const localNow = now.setZone(zone);
  const earliest = now.plus({ minutes: minAdvance });
  const latest = localNow.plus({ days: maxAdvanceDays }).endOf("day");

  if (day.startOf("day") > latest) {
    return { ...empty, outsideWindow: true };
  }

  const dayStartUtc = day.startOf("day").toUTC().toJSDate();
  const dayEndUtc = day.endOf("day").toUTC().toJSDate();

  const [appointments, blockedPeriods] = await Promise.all([
    db.appointment.findMany({
      where: {
        id: input.excludeAppointmentId ? { not: input.excludeAppointmentId } : undefined,
        status: { in: OCCUPYING_STATUSES },
        startAt: { lt: dayEndUtc },
        endAt: { gt: dayStartUtc },
      },
      include: { customer: true, service: true },
    }),
    db.blockedPeriod.findMany({
      where: { startAt: { lt: dayEndUtc }, endAt: { gt: dayStartUtc } },
    }),
  ]);

  const openMinutes = toMinutes(businessHour.opensAt);
  const closeMinutes = toMinutes(businessHour.closesAt);
  const breakStart = businessHour.breakStart ? toMinutes(businessHour.breakStart) : null;
  const breakEnd = businessHour.breakEnd ? toMinutes(businessHour.breakEnd) : null;
  const slots: AgendaSlot[] = [];

  for (let startMinutes = openMinutes; startMinutes + service.durationMinutes <= closeMinutes; startMinutes += interval) {
    const start = day.startOf("day").plus({ minutes: startMinutes });
    const end = start.plus({ minutes: service.durationMinutes });
    const startMs = start.toMillis();
    const endMs = end.toMillis();

    let status: SlotStatus = "available";
    let reason: string | undefined;
    let appointment: AgendaSlot["appointment"];

    if (startMs < earliest.toMillis()) {
      status = "past";
      reason = "Horário indisponível pela antecedência mínima ou por já ter passado.";
    } else if (breakStart !== null && breakEnd !== null && overlaps(startMinutes, startMinutes + service.durationMinutes, breakStart, breakEnd)) {
      status = "blocked";
      reason = "Pausa da barbearia.";
    } else {
      const block = blockedPeriods.find((item) => overlaps(startMs, endMs, item.startAt.getTime(), item.endAt.getTime()));
      const busy = appointments.find((item) => overlaps(startMs, endMs, item.startAt.getTime(), item.endAt.getTime()));

      if (block) {
        status = "blocked";
        reason = block.reason || "Bloqueio manual.";
      } else if (busy) {
        status = "booked";
        reason = "Horário reservado.";
        appointment = {
          id: busy.id,
          code: busy.code,
          status: busy.status,
          customerName: busy.customer.name,
          serviceName: busy.service.name,
          paymentStatus: busy.paymentStatus,
        };
      }
    }

    if (input.includeUnavailable || status === "available") {
      slots.push({
        time: start.toFormat("HH:mm"),
        startAt: start.toUTC().toISO()!,
        endAt: end.toUTC().toISO()!,
        status,
        reason,
        appointment,
      });
    }
  }

  return { ...empty, slots };
}

export interface GeneralAgendaSlot extends AgendaSlot {
  availableServiceIds?: number[];
}

interface BuildGeneralAgendaInput {
  date: string;
  includeUnavailable?: boolean;
  db?: Database;
}

export async function buildGeneralAgenda(input: BuildGeneralAgendaInput) {
  const db = input.db ?? prisma;
  const settings = await getSettingsFrom(db);
  const zone = settings.timezone || "America/Belem";
  const day = validDate(input.date, zone);
  const interval = Math.max(5, settingNumber(settings, "slot_interval_minutes", 30));
  const minAdvance = Math.max(0, settingNumber(settings, "min_advance_minutes", 60));
  const maxAdvanceDays = Math.max(1, settingNumber(settings, "max_advance_days", 30));

  const [services, hours] = await Promise.all([
    db.service.findMany({
      where: { active: true },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    }),
    db.businessHour.findMany({ orderBy: { weekday: "asc" } }),
  ]);

  const weekday = day.weekday % 7;
  const businessHour = hours.find((item) => item.weekday === weekday);
  const empty = {
    date: input.date,
    timezone: zone,
    service: { id: 0, name: "Todos os serviços", durationMinutes: 0, priceCents: 0 },
    closed: !businessHour?.isOpen,
    outsideWindow: false,
    slots: [] as GeneralAgendaSlot[],
  };

  if (!businessHour?.isOpen || services.length === 0) return empty;

  const now = DateTime.utc();
  const localNow = now.setZone(zone);
  const earliest = now.plus({ minutes: minAdvance });
  const latest = localNow.plus({ days: maxAdvanceDays }).endOf("day");

  if (day.startOf("day") > latest) {
    return { ...empty, outsideWindow: true };
  }

  const dayStartUtc = day.startOf("day").toUTC().toJSDate();
  const dayEndUtc = day.endOf("day").toUTC().toJSDate();
  const [appointments, blockedPeriods] = await Promise.all([
    db.appointment.findMany({
      where: {
        status: { in: OCCUPYING_STATUSES },
        startAt: { lt: dayEndUtc },
        endAt: { gt: dayStartUtc },
      },
      include: { customer: true, service: true },
    }),
    db.blockedPeriod.findMany({
      where: { startAt: { lt: dayEndUtc }, endAt: { gt: dayStartUtc } },
    }),
  ]);

  const openMinutes = toMinutes(businessHour.opensAt);
  const closeMinutes = toMinutes(businessHour.closesAt);
  const breakStart = businessHour.breakStart ? toMinutes(businessHour.breakStart) : null;
  const breakEnd = businessHour.breakEnd ? toMinutes(businessHour.breakEnd) : null;
  const startTimes = new Set<number>();

  for (const service of services) {
    for (
      let startMinutes = openMinutes;
      startMinutes + service.durationMinutes <= closeMinutes;
      startMinutes += interval
    ) {
      startTimes.add(startMinutes);
    }
  }

  const slots: GeneralAgendaSlot[] = [];
  for (const startMinutes of [...startTimes].sort((a, b) => a - b)) {
    const start = day.startOf("day").plus({ minutes: startMinutes });
    const startMs = start.toMillis();
    let status: SlotStatus;
    let reason: string | undefined;
    let appointment: AgendaSlot["appointment"];
    const availableServiceIds: number[] = [];

    if (startMs < earliest.toMillis()) {
      status = "past";
      reason = "Horário indisponível pela antecedência mínima ou por já ter passado.";
    } else {
      let booked: (typeof appointments)[number] | undefined;
      let blockedReason: string | undefined;

      for (const service of services) {
        const endMinutes = startMinutes + service.durationMinutes;
        if (endMinutes > closeMinutes) continue;

        const end = start.plus({ minutes: service.durationMinutes });
        const endMs = end.toMillis();

        if (
          breakStart !== null &&
          breakEnd !== null &&
          overlaps(startMinutes, endMinutes, breakStart, breakEnd)
        ) {
          blockedReason = "Pausa da barbearia.";
          continue;
        }

        const block = blockedPeriods.find((item) =>
          overlaps(startMs, endMs, item.startAt.getTime(), item.endAt.getTime()),
        );
        if (block) {
          blockedReason = block.reason || "Bloqueio manual.";
          continue;
        }

        const busy = appointments.find((item) =>
          overlaps(startMs, endMs, item.startAt.getTime(), item.endAt.getTime()),
        );
        if (busy) {
          booked ??= busy;
          continue;
        }

        availableServiceIds.push(service.id);
      }

      if (availableServiceIds.length > 0) {
        status = "available";
      } else if (booked) {
        status = "booked";
        reason = "Horário reservado.";
        appointment = {
          id: booked.id,
          code: booked.code,
          status: booked.status,
          customerName: booked.customer.name,
          serviceName: booked.service.name,
          paymentStatus: booked.paymentStatus,
        };
      } else {
        status = "blocked";
        reason = blockedReason || "Horário indisponível.";
      }
    }

    if (input.includeUnavailable !== false || status === "available") {
      slots.push({
        time: start.toFormat("HH:mm"),
        startAt: start.toUTC().toISO()!,
        endAt: start.plus({ minutes: interval }).toUTC().toISO()!,
        status,
        reason,
        appointment,
        availableServiceIds: status === "available" ? availableServiceIds : undefined,
      });
    }
  }

  return { ...empty, slots };
}

async function getSettingsFrom(db: Database) {
  const rows = await db.businessSetting.findMany();
  return Object.fromEntries(rows.map((row) => [row.key, row.value]));
}

interface CreateAppointmentInput {
  serviceId: number;
  date: string;
  time: string;
  customerName: string;
  customerPhone: string;
  customerNotes?: string;
}

export async function createAppointment(input: CreateAppointmentInput) {
  if (!TIME_PATTERN.test(input.time)) throw badRequest("Horário inválido.");

  return prisma.$transaction(
    async (tx) => {
      // Mutex de linha: serializa a reserva da única cadeira antes de verificar conflitos.
      await tx.$queryRawUnsafe("SELECT id FROM scheduling_lock WHERE id = 1 FOR UPDATE");

      const agenda = await buildAgenda({
        date: input.date,
        serviceId: input.serviceId,
        includeUnavailable: true,
        db: tx,
      });
      const slot = agenda.slots.find((item) => item.time === input.time);

      if (!slot) throw conflict("Este horário não faz parte da grade de atendimento.");
      if (slot.status !== "available") {
        throw conflict("Este horário acabou de ser reservado ou está indisponível. Escolha outro.", {
          status: slot.status,
        });
      }

      const phone = input.customerPhone.replace(/\D/g, "");
      const existingCustomer = await tx.customer.findFirst({ where: { phone } });
      const customer = existingCustomer
        ? await tx.customer.update({
            where: { id: existingCustomer.id },
            data: { name: input.customerName.trim() },
          })
        : await tx.customer.create({
            data: { name: input.customerName.trim(), phone },
          });

      return tx.appointment.create({
        data: {
          customerId: customer.id,
          serviceId: input.serviceId,
          startAt: new Date(slot.startAt),
          endAt: new Date(slot.endAt),
          status: AppointmentStatus.PENDING,
          customerNotes: input.customerNotes?.trim() || null,
          events: {
            create: {
              type: "CREATED",
              message: "Agendamento solicitado pelo site.",
              metadata: { source: "public-site" },
            },
          },
        },
        include: { customer: true, service: true },
      });
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted, timeout: 15_000 },
  );
}

export async function rescheduleAppointment(id: number, date: string, time: string) {
  if (!TIME_PATTERN.test(time)) throw badRequest("Horário inválido.");

  return prisma.$transaction(
    async (tx) => {
      await tx.$queryRawUnsafe("SELECT id FROM scheduling_lock WHERE id = 1 FOR UPDATE");
      const current = await tx.appointment.findUnique({ where: { id } });
      if (!current) throw notFound("Agendamento não encontrado.");
      if (["CANCELLED", "COMPLETED", "NO_SHOW"].includes(current.status)) {
        throw conflict("Este agendamento não pode mais ser remarcado.");
      }

      const agenda = await buildAgenda({
        date,
        serviceId: current.serviceId,
        includeUnavailable: true,
        excludeAppointmentId: id,
        db: tx,
      });
      const slot = agenda.slots.find((item) => item.time === time);

      if (!slot || slot.status !== "available") {
        throw conflict("O novo horário está indisponível.");
      }

      return tx.appointment.update({
        where: { id },
        data: {
          startAt: new Date(slot.startAt),
          endAt: new Date(slot.endAt),
          events: {
            create: {
              type: "RESCHEDULED",
              message: `Remarcado para ${date} às ${time}.`,
              metadata: { date, time },
            },
          },
        },
        include: { customer: true, service: true },
      });
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted, timeout: 15_000 },
  );
}

export async function getHours() {
  return getBusinessHours();
}
