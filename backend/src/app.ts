import express from "express";
import path from "node:path";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import { env } from "./config/env";
import { uploadsDirectory } from "./config/uploads";
import { routes } from "./routes";
import { notFound } from "./middlewares/not-found";
import { errorHandler } from "./middlewares/error-handler";

export function createApp() {
  const app = express();

  app.disable("x-powered-by");
  app.set("trust proxy", 1);

  const contentSecurityDirectives = helmet.contentSecurityPolicy.getDefaultDirectives();

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          ...contentSecurityDirectives,
          // Pré-visualização local do editor de imagens (URL.createObjectURL).
          "img-src": ["'self'", "data:", "https:", "blob:"],
        },
      },
    }),
  );
  app.use(
    cors((request, callback) => {
      const origin = request.header("Origin");
      const requestOrigin = `${request.protocol}://${request.get("host")}`;
      // Mesma origem não precisa de CORS; origens externas usam a allowlist.
      if (!origin || !env.isProduction || env.corsOrigins.includes(origin) || origin === requestOrigin) {
        callback(null, { origin: true, credentials: true });
        return;
      }
      callback(new Error("Origem não permitida pelo CORS"));
    }),
  );
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());
app.use("/uploads", express.static(uploadsDirectory, { maxAge: "7d" }));
  app.use(morgan(env.isProduction ? "combined" : "dev"));
  // O limite geral vale para a API, não para os arquivos estáticos do site.
  app.use(
    "/api",
    rateLimit({
      windowMs: 60_000,
      limit: 120,
      standardHeaders: "draft-7",
      legacyHeaders: false,
      message: { error: "rate_limited", message: "Muitas requisições. Tente novamente em instantes." },
    }),
  );

  app.use("/api/v1", routes);

  // Em produção, o mesmo processo Node serve o site e a API.
  // Isso permite publicar frontend, backend e Socket.IO em um único domínio.
  if (env.isProduction) {
    const frontendDist = path.resolve(__dirname, "../../frontend/dist");
    app.use(express.static(frontendDist, { index: false, maxAge: "1h" }));
    app.get("*", (request, response, next) => {
      if (request.path.startsWith("/api") || request.path.startsWith("/socket.io")) {
        next();
        return;
      }
      response.sendFile(path.join(frontendDist, "index.html"));
    });
  }

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
