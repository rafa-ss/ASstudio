import type { Request, Response } from "express";
import { prisma } from "../lib/prisma";
import { asyncHandler } from "../lib/async-handler";
import { conflict, notFound } from "../lib/http-error";
import { slugify } from "../validators/common";
import { removeUploadedImageIfUnused } from "../services/media.service";

async function uniqueServiceSlug(base: string, ignoreId?: number) {
  const root = slugify(base) || "servico";
  let slug = root;
  let suffix = 2;
  while (true) {
    const found = await prisma.service.findUnique({ where: { slug } });
    if (!found || found.id === ignoreId) return slug;
    slug = `${root}-${suffix++}`;
  }
}

async function uniquePostSlug(base: string, ignoreId?: number) {
  const root = slugify(base) || "artigo";
  let slug = root;
  let suffix = 2;
  while (true) {
    const found = await prisma.blogPost.findUnique({ where: { slug } });
    if (!found || found.id === ignoreId) return slug;
    slug = `${root}-${suffix++}`;
  }
}

export const listServices = asyncHandler(async (_request: Request, response: Response) => {
  const services = await prisma.service.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: { _count: { select: { appointments: true } } },
  });
  response.json({ services });
});

export const createService = asyncHandler(async (request: Request, response: Response) => {
  const body = request.body;
  const service = await prisma.service.create({
    data: {
      name: body.name.trim(),
      slug: await uniqueServiceSlug(body.name),
      description: body.description.trim(),
      imageUrl: body.imageUrl || null,
      priceCents: body.priceCents,
      durationMinutes: body.durationMinutes,
      active: body.active ?? true,
      sortOrder: body.sortOrder ?? 0,
    },
  });
  response.status(201).json({ service });
});

export const updateService = asyncHandler(async (request: Request, response: Response) => {
  const id = Number(request.params.id);
  const current = await prisma.service.findUnique({ where: { id } });
  if (!current) throw notFound("Serviço não encontrado.");

  const body = request.body;
  const service = await prisma.service.update({
    where: { id },
    data: {
      name: body.name?.trim(),
      slug: body.name ? await uniqueServiceSlug(body.name, id) : undefined,
      description: body.description?.trim(),
      imageUrl: body.imageUrl === undefined ? undefined : body.imageUrl || null,
      priceCents: body.priceCents,
      durationMinutes: body.durationMinutes,
      active: body.active,
      sortOrder: body.sortOrder,
    },
  });
  if (current.imageUrl && current.imageUrl !== service.imageUrl) {
    await removeUploadedImageIfUnused(current.imageUrl);
  }
  response.json({ service });
});

export const deleteService = asyncHandler(async (request: Request, response: Response) => {
  const id = Number(request.params.id);
  const service = await prisma.service.findUnique({
    where: { id },
    include: { _count: { select: { appointments: true } } },
  });
  if (!service) throw notFound("Serviço não encontrado.");
  if (service._count.appointments > 0) {
    throw conflict("Este serviço possui agendamentos. Desative-o para preservar o histórico.");
  }
  await prisma.service.delete({ where: { id } });
  if (service.imageUrl) await removeUploadedImageIfUnused(service.imageUrl);
  response.status(204).end();
});

export const listPosts = asyncHandler(async (request: Request, response: Response) => {
  const status = typeof request.query.status === "string" ? request.query.status : undefined;
  const search = typeof request.query.search === "string" ? request.query.search : undefined;
  const posts = await prisma.blogPost.findMany({
    where: {
      status: status === "DRAFT" || status === "PUBLISHED" ? status : undefined,
      title: search ? { contains: search } : undefined,
    },
    include: { category: true },
    orderBy: { updatedAt: "desc" },
  });
  response.json({ posts });
});

export const getPost = asyncHandler(async (request: Request, response: Response) => {
  const post = await prisma.blogPost.findUnique({
    where: { id: Number(request.params.id) },
    include: { category: true },
  });
  if (!post) throw notFound("Artigo não encontrado.");
  response.json({ post });
});

export const createPost = asyncHandler(async (request: Request, response: Response) => {
  const body = request.body;
  const post = await prisma.blogPost.create({
    data: {
      title: body.title.trim(),
      slug: await uniquePostSlug(body.title),
      excerpt: body.excerpt?.trim() || null,
      content: body.content,
      coverImageUrl: body.coverImageUrl || null,
      status: body.status ?? "DRAFT",
      categoryId: body.categoryId || null,
      seoTitle: body.seoTitle?.trim() || null,
      seoDescription: body.seoDescription?.trim() || null,
      publishedAt: body.status === "PUBLISHED" ? new Date() : null,
    },
  });
  response.status(201).json({ post });
});

export const updatePost = asyncHandler(async (request: Request, response: Response) => {
  const id = Number(request.params.id);
  const current = await prisma.blogPost.findUnique({ where: { id } });
  if (!current) throw notFound("Artigo não encontrado.");

  const body = request.body;
  const nextStatus = body.status ?? current.status;
  const post = await prisma.blogPost.update({
    where: { id },
    data: {
      title: body.title?.trim(),
      slug: body.title ? await uniquePostSlug(body.title, id) : undefined,
      excerpt: body.excerpt === undefined ? undefined : body.excerpt?.trim() || null,
      content: body.content,
      coverImageUrl: body.coverImageUrl === undefined ? undefined : body.coverImageUrl || null,
      status: body.status,
      categoryId: body.categoryId === undefined ? undefined : body.categoryId || null,
      seoTitle: body.seoTitle === undefined ? undefined : body.seoTitle?.trim() || null,
      seoDescription: body.seoDescription === undefined ? undefined : body.seoDescription?.trim() || null,
      publishedAt:
        nextStatus === "PUBLISHED" && !current.publishedAt
          ? new Date()
          : nextStatus === "DRAFT"
            ? null
            : undefined,
    },
  });
  if (current.coverImageUrl && current.coverImageUrl !== post.coverImageUrl) {
    await removeUploadedImageIfUnused(current.coverImageUrl);
  }
  response.json({ post });
});

export const deletePost = asyncHandler(async (request: Request, response: Response) => {
  const id = Number(request.params.id);
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) throw notFound("Artigo não encontrado.");
  await prisma.blogPost.delete({ where: { id } });
  if (post.coverImageUrl) await removeUploadedImageIfUnused(post.coverImageUrl);
  response.status(204).end();
});

export const listCategories = asyncHandler(async (_request: Request, response: Response) => {
  const categories = await prisma.blogCategory.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { posts: true } } },
  });
  response.json({ categories });
});

export const createCategory = asyncHandler(async (request: Request, response: Response) => {
  const base = slugify(request.body.name) || "categoria";
  let slug = base;
  let suffix = 2;
  while (await prisma.blogCategory.findUnique({ where: { slug } })) slug = `${base}-${suffix++}`;

  const category = await prisma.blogCategory.create({
    data: { name: request.body.name.trim(), slug },
  });
  response.status(201).json({ category });
});

export const deleteCategory = asyncHandler(async (request: Request, response: Response) => {
  const id = Number(request.params.id);
  const category = await prisma.blogCategory.findUnique({ where: { id } });
  if (!category) throw notFound("Categoria não encontrada.");
  await prisma.blogCategory.delete({ where: { id } });
  response.status(204).end();
});
