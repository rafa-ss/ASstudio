import type { Request, Response } from "express";
import { prisma } from "../lib/prisma";
import { asyncHandler } from "../lib/async-handler";
import { notFound } from "../lib/http-error";
import { getBusinessHours, getSettings, publicSettings } from "../services/settings.service";
import { buildAgenda, createAppointment } from "../services/scheduling.service";
import { emitAdmin } from "../realtime";
import { notifyNewAppointment } from "../services/push.service";

export const bootstrap = asyncHandler(async (_request: Request, response: Response) => {
  const [settings, hours] = await Promise.all([getSettings(), getBusinessHours()]);
  response.json({ settings: publicSettings(settings), hours });
});

export const listServices = asyncHandler(async (_request: Request, response: Response) => {
  const services = await prisma.service.findMany({
    where: { active: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });
  response.json({ services });
});

export const getAvailability = asyncHandler(async (request: Request, response: Response) => {
  const { serviceId, date } = request.query as unknown as { serviceId: number; date: string };
  const agenda = await buildAgenda({ serviceId, date, includeUnavailable: false });
  response.setHeader("Cache-Control", "no-store");
  response.json(agenda);
});

export const createPublicAppointment = asyncHandler(async (request: Request, response: Response) => {
  const appointment = await createAppointment(request.body);
  emitAdmin("appointment:created", { id: appointment.id, code: appointment.code });
  void notifyNewAppointment(appointment).catch((error) => {
    console.error("[push] Falha ao avisar novo agendamento:", error);
  });

  response.status(201).json({
    appointment: {
      id: appointment.id,
      code: appointment.code,
      status: appointment.status,
      startAt: appointment.startAt,
      endAt: appointment.endAt,
      service: appointment.service,
      customer: { name: appointment.customer.name, phone: appointment.customer.phone },
    },
  });
});

export const getPublicAppointment = asyncHandler(async (request: Request, response: Response) => {
  const appointment = await prisma.appointment.findUnique({
    where: { code: String(request.params.code) },
    include: { service: true, customer: true },
  });
  if (!appointment) throw notFound("Agendamento não encontrado.");

  response.json({
    appointment: {
      code: appointment.code,
      status: appointment.status,
      paymentStatus: appointment.paymentStatus,
      startAt: appointment.startAt,
      endAt: appointment.endAt,
      service: { name: appointment.service.name, priceCents: appointment.service.priceCents },
      customer: { name: appointment.customer.name },
    },
  });
});

export const listPosts = asyncHandler(async (request: Request, response: Response) => {
  const category = typeof request.query.category === "string" ? request.query.category : undefined;
  const posts = await prisma.blogPost.findMany({
    where: {
      status: "PUBLISHED",
      category: category ? { slug: category } : undefined,
    },
    include: { category: true },
    orderBy: { publishedAt: "desc" },
  });
  response.json({ posts });
});

export const getPost = asyncHandler(async (request: Request, response: Response) => {
  const post = await prisma.blogPost.findFirst({
    where: { slug: String(request.params.slug), status: "PUBLISHED" },
    include: { category: true },
  });
  if (!post) throw notFound("Artigo não encontrado.");
  response.json({ post });
});

export const listCategories = asyncHandler(async (_request: Request, response: Response) => {
  const categories = await prisma.blogCategory.findMany({ orderBy: { name: "asc" } });
  response.json({ categories });
});

export const listGallery = asyncHandler(async (_request: Request, response: Response) => {
  const images = await prisma.galleryImage.findMany({
    where: { active: true },
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
  });
  response.json({ images });
});
