import fs from "node:fs/promises";
import { prisma } from "../lib/prisma";
import { resolveUploadPath } from "../config/uploads";

export async function removeUploadedImageIfUnused(url: string) {
  if (!url.startsWith("/uploads/")) return;

  const [galleryUses, logoUses, serviceUses, postUses] = await Promise.all([
    prisma.galleryImage.count({ where: { url } }),
    prisma.businessSetting.count({ where: { key: "logo_url", value: url } }),
    prisma.service.count({ where: { imageUrl: url } }),
    prisma.blogPost.count({ where: { coverImageUrl: url } }),
  ]);
  if (galleryUses > 0 || logoUses > 0 || serviceUses > 0 || postUses > 0) return;

  const filePath = resolveUploadPath(url);
  if (!filePath) return;
  await fs.unlink(filePath).catch(() => undefined);
}