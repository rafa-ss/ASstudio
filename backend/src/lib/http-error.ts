export class HttpError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
    public readonly code = "request_error",
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = "HttpError";
  }
}

export const badRequest = (message: string, details?: unknown) =>
  new HttpError(400, message, "bad_request", details);
export const unauthorized = (message = "Sessão inválida ou expirada.") =>
  new HttpError(401, message, "unauthorized");
export const notFound = (message = "Registro não encontrado.") => new HttpError(404, message, "not_found");
export const conflict = (message: string, details?: unknown) =>
  new HttpError(409, message, "conflict", details);
