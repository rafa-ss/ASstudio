import { Router } from "express";
import rateLimit from "express-rate-limit";
import {
  bootstrap,
  createPublicAppointment,
  getAvailability,
  getPost,
  getPublicAppointment,
  listCategories,
  listGallery,
  listPosts,
  listServices,
} from "../controllers/public.controller";
import { validate } from "../middlewares/validate";
import { availabilityQuerySchema, publicAppointmentSchema } from "../validators/common";

export const publicRoutes = Router();

const bookingLimiter = rateLimit({
  windowMs: 10 * 60_000,
  limit: 12,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "rate_limited", message: "Muitas tentativas de agendamento. Aguarde alguns minutos." },
});

publicRoutes.get("/bootstrap", bootstrap);
publicRoutes.get("/services", listServices);
publicRoutes.get("/availability", validate({ query: availabilityQuerySchema }), getAvailability);
publicRoutes.post("/appointments", bookingLimiter, validate({ body: publicAppointmentSchema }), createPublicAppointment);
publicRoutes.get("/appointments/:code", getPublicAppointment);
publicRoutes.get("/posts", listPosts);
publicRoutes.get("/posts/:slug", getPost);
publicRoutes.get("/categories", listCategories);
publicRoutes.get("/gallery", listGallery);
