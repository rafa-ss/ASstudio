import type { NextFunction, Request, Response } from "express";
import { getAdminByToken, SESSION_COOKIE } from "../services/auth.service";
import { unauthorized } from "../lib/http-error";

export async function requireAdmin(request: Request, _response: Response, next: NextFunction) {
  try {
    const admin = await getAdminByToken(request.cookies?.[SESSION_COOKIE]);
    if (!admin) throw unauthorized();
    request.admin = admin;
    next();
  } catch (error) {
    next(error);
  }
}
