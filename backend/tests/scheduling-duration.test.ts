import test, { after } from "node:test";
import assert from "node:assert/strict";
import { DateTime } from "luxon";
import { prisma } from "../src/lib/prisma";
import { buildAgenda, buildGeneralAgenda, createAppointment } from "../src/services/scheduling.service";

// Este teste limpa agendamentos. Exige um banco descartável e uma confirmação explícita.
const databaseName = (() => {
  try {
    return new URL(process.env.DATABASE_URL ?? "").pathname.replace(/^\//, "");
  } catch {
    return "";
  }
})();
if (process.env.ALLOW_SCHEDULING_TEST !== "1" || !/(^|[_-])test([_-]|$)/i.test(databaseName)) {
  throw new Error(
    "Teste destrutivo bloqueado. Use um banco cujo nome contenha 'test' e defina ALLOW_SCHEDULING_TEST=1.",
  );
}

const zone = "America/Belem";
const date = DateTime.utc().setZone(zone).plus({ days: 7 }).toISODate()!;

async function resetAppointments() {
  await prisma.appointmentEvent.deleteMany();
  await prisma.appointment.deleteMany();
}

async function slotAt(serviceId: number, time: string) {
  const agenda = await buildAgenda({ date, serviceId, includeUnavailable: true });
  const slot = agenda.slots.find((item) => item.time === time);
  assert.ok(slot, `O horário ${time} deveria existir na grade.`);
  return slot;
}

async function serviceWithDuration(name: string, durationMinutes: number) {
  const slug = `teste-${durationMinutes}-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  return prisma.service.create({
    data: {
      name,
      slug,
      description: "Serviço usado no teste de duração da agenda.",
      priceCents: 5000,
      durationMinutes,
      active: true,
    },
  });
}

test("a agenda respeita a duração real de cada serviço", async (t) => {
  await resetAppointments();
  await prisma.service.deleteMany({ where: { slug: { startsWith: "teste-" } } });
  await prisma.schedulingLock.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1, name: "appointment-booking" },
  });
  await prisma.businessHour.deleteMany();
  await prisma.businessHour.createMany({
    data: Array.from({ length: 7 }, (_, weekday) => ({
      weekday,
      isOpen: true,
      opensAt: "08:00",
      closesAt: "12:00",
      breakStart: null,
      breakEnd: null,
    })),
  });
  for (const [key, value] of Object.entries({
    timezone: zone,
    slot_interval_minutes: "30",
    min_advance_minutes: "0",
    max_advance_days: "30",
  })) {
    await prisma.businessSetting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  }

  const service20 = await serviceWithDuration("Cabelo 20 minutos", 20);
  const service30 = await serviceWithDuration("Serviço 30 minutos", 30);
  const service45 = await serviceWithDuration("Serviço 45 minutos", 45);
  const service50 = await serviceWithDuration("Serviço 50 minutos", 50);

  await t.test("20 minutos às 10:00 terminam às 10:20 e liberam 10:30", async () => {
    await resetAppointments();
    const appointment = await createAppointment({
      serviceId: service20.id,
      date,
      time: "10:00",
      customerName: "Cliente Teste",
      customerPhone: "5591999999999",
    });

    assert.equal((appointment.endAt.getTime() - appointment.startAt.getTime()) / 60000, 20);
    assert.equal((await slotAt(service20.id, "10:00")).status, "booked");
    assert.equal((await slotAt(service20.id, "10:30")).status, "available");
  });

  await t.test("30 minutos às 10:00 também liberam 10:30", async () => {
    await resetAppointments();
    await createAppointment({
      serviceId: service30.id,
      date,
      time: "10:00",
      customerName: "Cliente Teste",
      customerPhone: "5591999999999",
    });
    assert.equal((await slotAt(service30.id, "10:30")).status, "available");
  });

  await t.test("45 minutos às 10:00 bloqueiam 10:30 e liberam 11:00", async () => {
    await resetAppointments();
    await createAppointment({
      serviceId: service45.id,
      date,
      time: "10:00",
      customerName: "Cliente Teste",
      customerPhone: "5591999999999",
    });
    assert.equal((await slotAt(service45.id, "10:30")).status, "booked");
    assert.equal((await slotAt(service45.id, "11:00")).status, "available");
  });

  await t.test("50 minutos às 10:00 bloqueiam 10:30 e liberam 11:00", async () => {
    await resetAppointments();
    await createAppointment({
      serviceId: service50.id,
      date,
      time: "10:00",
      customerName: "Cliente Teste",
      customerPhone: "5591999999999",
    });
    assert.equal((await slotAt(service50.id, "10:30")).status, "booked");
    assert.equal((await slotAt(service50.id, "11:00")).status, "available");
  });

  await t.test("dois serviços de 20 minutos podem ocupar 10:00 e 10:30", async () => {
    await resetAppointments();
    await createAppointment({
      serviceId: service20.id,
      date,
      time: "10:00",
      customerName: "Primeiro Cliente",
      customerPhone: "5591999999999",
    });
    await createAppointment({
      serviceId: service20.id,
      date,
      time: "10:30",
      customerName: "Segundo Cliente",
      customerPhone: "5591888888888",
    });
    assert.equal((await slotAt(service20.id, "10:30")).status, "booked");
    assert.equal((await slotAt(service20.id, "11:00")).status, "available");
  });

  await t.test("a visão geral considera todos os serviços sem filtro", async () => {
    await resetAppointments();
    await createAppointment({
      serviceId: service20.id,
      date,
      time: "10:30",
      customerName: "Cliente das 10:30",
      customerPhone: "5591999999999",
    });

    const agenda = await buildGeneralAgenda({ date, includeUnavailable: true });
    const ten = agenda.slots.find((slot) => slot.time === "10:00");
    const tenThirty = agenda.slots.find((slot) => slot.time === "10:30");

    assert.equal(ten?.status, "available");
    assert.ok(ten?.availableServiceIds?.includes(service20.id));
    assert.ok(!ten?.availableServiceIds?.includes(service45.id));
    assert.equal(tenThirty?.status, "booked");
    assert.equal(tenThirty?.appointment?.customerName, "Cliente das 10:30");
  });

  await resetAppointments();
  await prisma.service.deleteMany({ where: { id: { in: [service20.id, service30.id, service45.id, service50.id] } } });
});

after(async () => {
  await prisma.$disconnect();
});
