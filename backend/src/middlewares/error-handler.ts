import type { NextFunction, Request, Response } from "express";
import { HttpError } from "../lib/http-error";

export function errorHandler(error: unknown, _request: Request, response: Response, _next: NextFunction) {
  const isProduction = process.env.NODE_ENV === "production";

  if (error instanceof HttpError) {
    response.status(error.statusCode).json({
      error: error.code,
      message: error.message,
      details: isProduction ? undefined : error.details,
    });
    return;
  }

  if (!isProduction) console.error("[api:error]", error);

  response.status(500).json({
    error: "internal_error",
    message: isProduction
      ? "Não foi possível processar a solicitação."
      : error instanceof Error
        ? error.message
        : "Erro interno inesperado",
  });
}
