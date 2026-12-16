import type { Request, Response } from "express";
import { prisma } from "../lib/prisma";
import { asyncHandler } from "../lib/async-handler";
import { conflict, notFound } from "../lib/http-error";

export const listCustomers = asyncHandler(async (request: Request, response: Response) => {
  const search = typeof request.query.search === "string" ? request.query.search.trim() : "";
  const customers = await prisma.customer.findMany({
    where: search
      ? {
          OR: [{ name: { contains: search } }, { phone: { contains: search.replace(/\D/g, "") || search } }],
        }
      : undefined,
    include: { _count: { select: { appointments: true } } },
    orderBy: { updatedAt: "desc" },
    take: 200,
  });
  response.json({ customers });
});

export const getCustomer = asyncHandler(async (request: Request, response: Response) => {
  const customer = await prisma.customer.findUnique({
    where: { id: Number(request.params.id) },
    include: {
      _count: { select: { appointments: true } },
      appointments: {
        include: { service: true },
        orderBy: { startAt: "desc" },
        take: 100,
      },
    },
  });
  if (!customer) throw notFound("Cliente não encontrado.");
  response.json({ customer });
});

export const updateCustomer = asyncHandler(async (request: Request, response: Response) => {
  const id = Number(request.params.id);
  const customer = await prisma.customer.findUnique({ where: { id } });
  if (!customer) throw notFound("Cliente não encontrado.");

  const updated = await prisma.customer.update({
    where: { id },
    data: {
      name: typeof request.body.name === "string" ? request.body.name.trim() : undefined,
      phone: typeof request.body.phone === "string" ? request.body.phone.replace(/\D/g, "") : undefined,
      email: request.body.email === undefined ? undefined : request.body.email?.trim() || null,
      notes: request.body.notes === undefined ? undefined : request.body.notes?.trim() || null,
    },
  });
  response.json({ customer: updated });
});

export const deleteCustomer = asyncHandler(async (request: Request, response: Response) => {
  const id = Number(request.params.id);
  const customer = await prisma.customer.findUnique({
    where: { id },
    include: { _count: { select: { appointments: true } } },
  });
  if (!customer) throw notFound("Cliente não encontrado.");
  if (customer._count.appointments > 0) {
    throw conflict(
      `Este cliente possui ${customer._count.appointments} agendamento(s). Para preservar o histórico, ele não pode ser excluído.`,
    );
  }

  await prisma.customer.delete({ where: { id } });
  response.status(204).end();
});
