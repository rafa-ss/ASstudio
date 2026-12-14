import type { Request, Response } from "express";

export function notFound(request: Request, response: Response) {
  response.status(404).json({
    error: "not_found",
    message: `Rota não encontrada: ${request.method} ${request.originalUrl}`,
  });
}
