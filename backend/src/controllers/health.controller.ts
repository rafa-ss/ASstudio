import type { Request, Response } from "express";
import { env } from "../config/env";
import { prisma } from "../lib/prisma";

export async function getHealth(_request: Request, response: Response) {
  let databaseStatus = env.DATABASE_URL ? "disconnected" : "not-configured";
  if (env.DATABASE_URL) {
    try {
      await prisma.$queryRaw`SELECT 1`;
      databaseStatus = "connected";
    } catch {
      databaseStatus = "disconnected";
    }
  }

  response.json({
    status: "ok",
    service: "as-studio-api",
    version: "0.1.0",
    timezone: env.APP_TIMEZONE,
    timestamp: new Date().toISOString(),
    database: {
      configured: Boolean(env.DATABASE_URL),
      status: databaseStatus,
    },
  });
}
