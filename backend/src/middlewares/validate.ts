import type { NextFunction, Request, Response } from "express";
import type { ZodTypeAny } from "zod";
import { badRequest } from "../lib/http-error";

interface Schemas {
  body?: ZodTypeAny;
  query?: ZodTypeAny;
  params?: ZodTypeAny;
}

export function validate(schemas: Schemas) {
  return (request: Request, _response: Response, next: NextFunction) => {
    try {
      if (schemas.body) request.body = schemas.body.parse(request.body);
      if (schemas.query) request.query = schemas.query.parse(request.query) as Request["query"];
      if (schemas.params) request.params = schemas.params.parse(request.params) as Request["params"];
      next();
    } catch (error) {
      next(badRequest("Dados inválidos.", error));
    }
  };
}
