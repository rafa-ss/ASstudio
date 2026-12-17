import type { Request, Response } from "express";
import { AppointmentStatus } from "@prisma/client";
import { DateTime } from "luxon";
import { prisma } from "../lib/prisma";
import { asyncHandler } from "../lib/async-handler";
import { badRequest, conflict, notFound } from "../lib/http-error";
import { buildAgenda, buildGeneralAgenda, createAppointment, rescheduleAppointment } from "../services/scheduling.service";
import { getSettings } from "../services/settings.service";
import { completeElapsedAppointments } from "../services/appointment-status.service";
import { emitAdmin } from "../realtime";

function localDateOrToday(value: unknown, zone: string) {
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  return DateTime.utc().setZone(zone).toISODate()!;
}

function customerWhatsAppNumber(value: string) {
  const digits = value.replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("55") && (digits.length === 12 || digits.length === 13)) return digits;
  if (digits.length === 10 || digits.length === 11) return `55${digits}`;
  return digits;
}

function dayRange(date: string, zone: string) {
  const day = DateTime.fromISO(date, { zone });
  if (!day.isValid) throw badRequest("Data inválida.");
  return {
    start: day.startOf("day").toUTC().toJSDate(),
    end: day.endOf("day").toUTC().toJSDate(),
  };
}

export const getDashboard = asyncHandler(async (request: Request, response: Response) => {
  await completeElapsedAppointments();
  const settings = await getSettings();
  const zone = settings.timezone || "America/Belem";
  const date = localDateOrToday(request.query.date, zone);
  const { start, end } = dayRange(date, zone);
  const now = new Date();

  const [todayAppointments, upcoming, customersCount] = await Promise.all([
    prisma.appointment.findMany({
      where: { startAt: { gte: start, lte: end } },
      include: { customer: true, service: true },
      orderBy: { startAt: "asc" },
    }),
    prisma.appointment.findMany({
      where: {
        startAt: { gte: now },
        status: { in: [AppointmentStatus.PENDING, AppointmentStatus.CONFIRMED] },
      },
      include: { customer: true, service: true },
      orderBy: { startAt: "asc" },
      take: 6,
    }),
    prisma.customer.count(),
  ]);

  const completed = todayAppointments.filter((item) => item.status === "COMPLETED");
  const revenueCents = completed.reduce((total, item) => total + item.service.priceCents, 0);

  response.json({
    date,
    stats: {
      today: todayAppointments.length,
      pending: todayAppointments.filter((item) => item.status === "PENDING").length,
      confirmed: todayAppointments.filter((item) => item.status === "CONFIRMED").length,
      completed: completed.length,
      cancelled: todayAppointments.filter((item) => item.status === "CANCELLED").length,
      noShow: todayAppointments.filter((item) => item.status === "NO_SHOW").length,
      customers: customersCount,
      revenueCents,
    },
    appointments: todayAppointments,
    upcoming,
  });
});

export const getAgenda = asyncHandler(async (request: Request, response: Response) => {
  await completeElapsedAppointments();
  const settings = await getSettings();
  const zone = settings.timezone || "America/Belem";
  const date = localDateOrToday(request.query.date, zone);
  const serviceParam = request.query.serviceId;

  if (serviceParam === undefined || serviceParam === "all") {
    const agenda = await buildGeneralAgenda({ date, includeUnavailable: true });
    response.setHeader("Cache-Control", "no-store");
    response.json(agenda);
    return;
  }

  const serviceId = Number(serviceParam);
  if (!Number.isInteger(serviceId) || serviceId <= 0) throw badRequest("Informe o serviço.");

  const agenda = await buildAgenda({ date, serviceId, includeUnavailable: true });
  response.setHeader("Cache-Control", "no-store");
  response.json(agenda);
});

export const listAppointments = asyncHandler(async (request: Request, response: Response) => {
  await completeElapsedAppointments();
  const settings = await getSettings();
  const zone = settings.timezone || "America/Belem";
  const today = DateTime.utc().setZone(zone);
  const from = localDateOrToday(request.query.from, zone);
  const to =
    typeof request.query.to === "string" && /^\d{4}-\d{2}-\d{2}$/.test(request.query.to)
      ? request.query.to
      : today.plus({ days: 30 }).toISODate()!;
  const status = typeof request.query.status === "string" ? request.query.status : undefined;
  const fromRange = dayRange(from, zone);
  const toRange = dayRange(to, zone);

  const appointments = await prisma.appointment.findMany({
    where: {
      startAt: { gte: fromRange.start, lte: toRange.end },
      status: status && status in AppointmentStatus ? (status as AppointmentStatus) : undefined,
    },
    include: { customer: true, service: true },
    orderBy: { startAt: "asc" },
    take: 500,
  });

  response.json({ appointments, from, to });
});

export const deleteAllAppointments = asyncHandler(async (_request: Request, response: Response) => {
  const result = await prisma.appointment.deleteMany({});
  emitAdmin("appointment:updated", { allDeleted: true });
  response.json({ deleted: result.count });
});

export const getAppointment = asyncHandler(async (request: Request, response: Response) => {
  await completeElapsedAppointments();
  const appointment = await prisma.appointment.findUnique({
    where: { id: Number(request.params.id) },
    include: {
      customer: true,
      service: true,
      events: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!appointment) throw notFound("Agendamento não encontrado.");
  response.json({ appointment });
});

export const createAdminAppointment = asyncHandler(async (request: Request, response: Response) => {
  const appointment = await createAppointment(request.body);
  emitAdmin("appointment:created", { id: appointment.id, code: appointment.code });
  response.status(201).json({ appointment });
});

const allowedTransitions: Record<AppointmentStatus, AppointmentStatus[]> = {
  PENDING: ["CONFIRMED", "CANCELLED", "NO_SHOW"],
  CONFIRMED: ["COMPLETED", "CANCELLED", "NO_SHOW"],
  CANCELLED: [],
  // A conclusão automática pode ser corrigida quando o cliente não compareceu
  // ou quando o atendimento precisa ser cancelado pelo ADM.
  COMPLETED: ["CANCELLED", "NO_SHOW"],
  NO_SHOW: [],
};

export const updateAppointmentStatus = asyncHandler(async (request: Request, response: Response) => {
  const id = Number(request.params.id);
  const nextStatus = request.body.status as AppointmentStatus;
  const current = await prisma.appointment.findUnique({ where: { id } });
  if (!current) throw notFound("Agendamento não encontrado.");

  if (!allowedTransitions[current.status].includes(nextStatus)) {
    throw conflict(`Não é possível alterar um agendamento ${current.status} para ${nextStatus}.`);
  }

  const now = new Date();
  const appointment = await prisma.appointment.update({
    where: { id },
    data: {
      status: nextStatus,
      confirmedAt: nextStatus === "CONFIRMED" ? now : undefined,
      cancelledAt: nextStatus === "CANCELLED" ? now : undefined,
      completedAt:
        nextStatus === "COMPLETED"
          ? now
          : nextStatus === "CANCELLED" || nextStatus === "NO_SHOW"
            ? null
            : undefined,
      events: {
        create: {
          type: nextStatus,
          message: request.body.reason || `Status alterado para ${nextStatus}.`,
          metadata: request.body.reason ? { reason: request.body.reason } : undefined,
        },
      },
    },
    include: { customer: true, service: true },
  });

  emitAdmin("appointment:updated", { id: appointment.id, status: appointment.status });
  response.json({ appointment });
});

export const reschedule = asyncHandler(async (request: Request, response: Response) => {
  const appointment = await rescheduleAppointment(Number(request.params.id), request.body.date, request.body.time);
  emitAdmin("appointment:updated", { id: appointment.id, status: appointment.status });
  response.json({ appointment });
});

export const getWhatsAppConfirmation = asyncHandler(async (request: Request, response: Response) => {
  await completeElapsedAppointments();
  const appointment = await prisma.appointment.findUnique({
    where: { id: Number(request.params.id) },
    include: { customer: true, service: true },
  });
  if (!appointment) throw notFound("Agendamento não encontrado.");

  const settings = await getSettings();
  const zone = settings.timezone || "America/Belem";
  const start = DateTime.fromJSDate(appointment.startAt).setZone(zone);
  const businessName = settings.business_name || "AS Studio";
  const message = [
    `Olá, ${appointment.customer.name}!`,
    `Seu horário na ${businessName} foi confirmado.`,
    `Data: ${start.toFormat("dd/MM/yyyy")}`,
    `Horário: ${start.toFormat("HH:mm")}`,
    `Serviço: ${appointment.service.name}`,
    `Código: ${appointment.code}`,
    settings.address ? `Endereço: ${settings.address}` : "",
    settings.booking_instructions || "",
  ]
    .filter(Boolean)
    .join("\n");

  const number = customerWhatsAppNumber(appointment.customer.phone);
  response.json({
    configured: Boolean(number),
    message,
    url: number ? `https://wa.me/${number}?text=${encodeURIComponent(message)}` : null,
  });
});
