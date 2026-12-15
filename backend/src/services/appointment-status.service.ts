import { AppointmentStatus } from "@prisma/client";
import { prisma } from "../lib/prisma";
import { emitAdmin } from "../realtime";

const ACTIVE_STATUSES = [AppointmentStatus.PENDING, AppointmentStatus.CONFIRMED];
const AUTO_COMPLETE_MESSAGE = "Atendimento concluído automaticamente após o término do horário agendado.";

let currentRun: Promise<number> | null = null;

async function completeElapsedAppointmentsNow() {
  const now = new Date();
  const candidates = await prisma.appointment.findMany({
    where: {
      status: { in: ACTIVE_STATUSES },
      endAt: { lte: now },
    },
    select: { id: true },
  });

  if (!candidates.length) return 0;

  const completedIds: number[] = [];

  await prisma.$transaction(async (transaction) => {
    for (const candidate of candidates) {
      // A condição de status impede que uma conclusão automática substitua
      // um cancelamento ou uma falta registrada ao mesmo tempo pelo ADM.
      const result = await transaction.appointment.updateMany({
        where: {
          id: candidate.id,
          status: { in: ACTIVE_STATUSES },
          endAt: { lte: now },
        },
        data: {
          status: AppointmentStatus.COMPLETED,
          completedAt: now,
        },
      });

      if (!result.count) continue;

      await transaction.appointmentEvent.create({
        data: {
          appointmentId: candidate.id,
          type: "COMPLETED",
          message: AUTO_COMPLETE_MESSAGE,
        },
      });
      completedIds.push(candidate.id);
    }
  });

  if (completedIds.length) {
    emitAdmin("appointment:updated", {
      ids: completedIds,
      status: AppointmentStatus.COMPLETED,
      automatic: true,
    });
  }

  return completedIds.length;
}

export function completeElapsedAppointments() {
  if (!currentRun) {
    currentRun = completeElapsedAppointmentsNow().finally(() => {
      currentRun = null;
    });
  }
  return currentRun;
}

export function startAppointmentAutoComplete(intervalMs = 30_000) {
  void completeElapsedAppointments();
  const timer = setInterval(() => {
    void completeElapsedAppointments();
  }, intervalMs);
  timer.unref();
  return timer;
}