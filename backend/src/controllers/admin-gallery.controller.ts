import type { Request, Response } from "express";
import { prisma } from "../lib/prisma";
import { asyncHandler } from "../lib/async-handler";
import { badRequest, notFound } from "../lib/http-error";
import { publicUploadUrl } from "../config/uploads";
import { removeUploadedImageIfUnused } from "../services/media.service";

export const uploadImage = asyncHandler(async (request: Request, response: Response) => {
  if (!request.file) throw badRequest("Selecione uma imagem.");
  response.status(201).json({ url: publicUploadUrl(request.file.filename) });
});

export const listGalleryAdmin = asyncHandler(async (_request: Request, response: Response) => {
  const images = await prisma.galleryImage.findMany({
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
  });
  response.json({ images });
});

export const createGalleryImage = asyncHandler(async (request: Request, response: Response) => {
  const count = await prisma.galleryImage.count();
  const image = await prisma.galleryImage.create({
    data: {
      url: request.body.url,
      title: request.body.title?.trim() || null,
      alt: request.body.alt.trim(),
      category: request.body.category || null,
      sortOrder: request.body.sortOrder ?? count + 1,
      active: request.body.active ?? true,
    },
  });
  response.status(201).json({ image });
});

export const updateGalleryImage = asyncHandler(async (request: Request, response: Response) => {
  const id = Number(request.params.id);
  const current = await prisma.galleryImage.findUnique({ where: { id } });
  if (!current) throw notFound("Imagem não encontrada.");

  const data: Record<string, unknown> = {};
  for (const key of ["url", "title", "alt", "category", "sortOrder", "active"] as const) {
    if (request.body[key] !== undefined) data[key] = request.body[key];
  }
  if (typeof data.alt === "string") data.alt = data.alt.trim();
  if (typeof data.title === "string") data.title = data.title.trim() || null;

  const image = await prisma.galleryImage.update({ where: { id }, data });
  if (current.url !== image.url) await removeUploadedImageIfUnused(current.url);
  response.json({ image });
});

export const deleteGalleryImage = asyncHandler(async (request: Request, response: Response) => {
  const id = Number(request.params.id);
  const image = await prisma.galleryImage.findUnique({ where: { id } });
  if (!image) throw notFound("Imagem não encontrada.");

  await prisma.galleryImage.delete({ where: { id } });
  await removeUploadedImageIfUnused(image.url);
  response.status(204).end();
});

export const reorderGallery = asyncHandler(async (request: Request, response: Response) => {
  const ids = request.body.ids as number[];
  const images = await prisma.galleryImage.findMany({ where: { id: { in: ids } }, select: { id: true } });
  if (images.length !== ids.length) throw badRequest("A ordenação contém imagens inválidas.");

  await prisma.$transaction(
    ids.map((id, index) => prisma.galleryImage.update({ where: { id }, data: { sortOrder: index + 1 } })),
  );
  response.json({ ok: true });
});