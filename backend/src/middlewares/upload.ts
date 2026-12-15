import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import type { RequestHandler } from "express";
import multer, { MulterError } from "multer";
import { uploadsDirectory } from "../config/uploads";
import { badRequest } from "../lib/http-error";

const extensions: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

const upload = multer({
  storage: multer.diskStorage({
    destination: uploadsDirectory,
    filename: (_request, file, callback) => {
      callback(null, `${Date.now()}-${randomUUID()}${extensions[file.mimetype]}`);
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_request, file, callback) => {
    callback(null, Boolean(extensions[file.mimetype]));
  },
});

async function hasValidSignature(filePath: string, mimeType: string) {
  const handle = await fs.open(filePath, "r");
  try {
    const buffer = Buffer.alloc(12);
    await handle.read(buffer, 0, 12, 0);
    if (mimeType === "image/jpeg") {
      return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    }
    if (mimeType === "image/png") {
      return buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    }
    if (mimeType === "image/webp") {
      return buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP";
    }
    return false;
  } finally {
    await handle.close();
  }
}

export const receiveImage: RequestHandler = (request, response, next) => {
  upload.single("image")(request, response, (error) => {
    if (error instanceof MulterError) {
      next(badRequest(error.code === "LIMIT_FILE_SIZE" ? "A imagem deve ter no máximo 5 MB." : "Falha no upload da imagem."));
      return;
    }
    if (error) {
      next(error);
      return;
    }
    next();
  });
};

export const validateUploadedImage: RequestHandler = async (request, _response, next) => {
  try {
    if (!request.file) throw badRequest("Selecione uma imagem JPG, PNG ou WebP.");
    if (!(await hasValidSignature(request.file.path, request.file.mimetype))) {
      await fs.unlink(request.file.path).catch(() => undefined);
      throw badRequest("O arquivo enviado não é uma imagem válida.");
    }
    next();
  } catch (error) {
    next(error);
  }
};