import { Router } from "express";
import { getHealth } from "../controllers/health.controller";
import { publicRoutes } from "./public.routes";
import { adminRoutes } from "./admin.routes";

export const routes = Router();

routes.get("/health", getHealth);
routes.use("/public", publicRoutes);
routes.use("/admin", adminRoutes);
