import path from "node:path";
import dotenv from "dotenv";
import { z } from "zod";

// Carrega backend/.env mesmo quando o processo é iniciado pela raiz do projeto.
dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(3333),
  CORS_ORIGINS: z.string().default("http://localhost:5173"),
  APP_TIMEZONE: z.string().default("America/Belem"),
  DATABASE_URL: z.string().optional(),
  SESSION_SECRET: z.string().optional(),
  VAPID_PUBLIC_KEY: z.string().optional(),
  VAPID_PRIVATE_KEY: z.string().optional(),
  VAPID_SUBJECT: z.string().default("mailto:admin@example.com"),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  // Falha cedo e de forma explícita: configuração inválida não sobe para produção.
  console.error("Configuração de ambiente inválida:", parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = {
  ...parsed.data,
  corsOrigins: parsed.data.CORS_ORIGINS.split(",").map((origin) => origin.trim()).filter(Boolean),
  isProduction: parsed.data.NODE_ENV === "production",
};
