import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { env } from "./env";

// Em produção, a pasta fica fora de hbuilds para sobreviver a novos deploys.
// Em desenvolvimento, fica dentro do workspace do backend.
export const uploadsDirectory = env.isProduction
  ? path.join(os.homedir(), "as-studio-uploads")
  : path.resolve(__dirname, "../../uploads");

fs.mkdirSync(uploadsDirectory, { recursive: true });

export function publicUploadUrl(filename: string) {
  return `/uploads/${filename}`;
}

export function resolveUploadPath(url: string) {
  if (!url.startsWith("/uploads/")) return null;
  const filename = url.slice("/uploads/".length);
  if (!filename || path.basename(filename) !== filename) return null;
  return path.join(uploadsDirectory, filename);
}