import type { Server as HttpServer } from "node:http";
import { Server } from "socket.io";
import { env } from "../config/env";
import { getAdminByToken, SESSION_COOKIE } from "../services/auth.service";

let io: Server | null = null;

function parseCookies(header?: string) {
  const result: Record<string, string> = {};
  if (!header) return result;
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key) result[key] = decodeURIComponent(rest.join("="));
  }
  return result;
}

export function initRealtime(server: HttpServer) {
  io = new Server(server, {
    cors: {
      origin: env.isProduction ? env.corsOrigins : true,
      credentials: true,
    },
  });

  io.use(async (socket, next) => {
    try {
      const cookies = parseCookies(socket.handshake.headers.cookie);
      const admin = await getAdminByToken(cookies[SESSION_COOKIE]);
      if (!admin) return next(new Error("unauthorized"));
      socket.data.adminId = admin.id;
      return next();
    } catch {
      return next(new Error("unauthorized"));
    }
  });

  io.on("connection", (socket) => {
    socket.join("admins");
  });

  return io;
}

export function emitAdmin(event: string, payload: unknown) {
  io?.to("admins").emit(event, payload);
}
