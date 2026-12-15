import type { Request, Response } from "express";
import { asyncHandler } from "../lib/async-handler";
import { unauthorized } from "../lib/http-error";
import { adminTheme, getSettings } from "../services/settings.service";
import {
  createSession,
  destroySession,
  SESSION_COOKIE,
  sessionCookieOptions,
  verifyCredentials,
} from "../services/auth.service";

export const login = asyncHandler(async (request: Request, response: Response) => {
  const { email, password } = request.body as { email: string; password: string };
  const admin = await verifyCredentials(email, password);
  if (!admin) throw unauthorized("E-mail ou senha inválidos.");

  const session = await createSession(admin.id);
  const settings = await getSettings();
  response.cookie(SESSION_COOKIE, session.token, sessionCookieOptions(session.expiresAt));
  response.json({
    admin: { id: admin.id, name: admin.name, email: admin.email },
    theme: adminTheme(settings),
  });
});

export const logout = asyncHandler(async (request: Request, response: Response) => {
  await destroySession(request.cookies?.[SESSION_COOKIE]);
  response.clearCookie(SESSION_COOKIE, { path: "/" });
  response.status(204).end();
});

export const me = asyncHandler(async (request: Request, response: Response) => {
  const admin = request.admin!;
  const settings = await getSettings();
  response.json({
    admin: { id: admin.id, name: admin.name, email: admin.email },
    theme: adminTheme(settings),
  });
});
