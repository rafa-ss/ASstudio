import { Router } from "express";
import rateLimit from "express-rate-limit";
import { login, logout, me } from "../controllers/admin-auth.controller";
import {
  createCategory,
  createPost,
  createService,
  deleteCategory,
  deletePost,
  deleteService,
  getPost,
  listCategories,
  listPosts,
  listServices,
  updatePost,
  updateService,
} from "../controllers/admin-catalog.controller";
import {
  createAdminAppointment,
  deleteAllAppointments,
  getAgenda,
  getAppointment,
  getDashboard,
  getWhatsAppConfirmation,
  listAppointments,
  reschedule,
  updateAppointmentStatus,
} from "../controllers/admin-appointments.controller";
import {
  getPushConfig,
  subscribePush,
  testPush,
  unsubscribePush,
} from "../controllers/admin-push.controller";
import {
  createBlockedPeriod,
  deleteBlockedPeriod,
  getSettingsAdmin,
  listBlockedPeriods,
  updateHours,
  updateSettings,
} from "../controllers/admin-settings.controller";
import {
  createGalleryImage,
  deleteGalleryImage,
  listGalleryAdmin,
  reorderGallery,
  updateGalleryImage,
  uploadImage,
} from "../controllers/admin-gallery.controller";
import { receiveImage, validateUploadedImage } from "../middlewares/upload";
import {
  deleteCustomer,
  getCustomer,
  listCustomers,
  updateCustomer,
} from "../controllers/admin-customers.controller";
import { requireAdmin } from "../middlewares/require-admin";
import { validate } from "../middlewares/validate";
import {
  blockedPeriodSchema,
  categorySchema,
  dateSchema,
  galleryImageSchema,
  galleryReorderSchema,
  hoursSchema,
  idParamSchema,
  loginSchema,
  postSchema,
  publicAppointmentSchema,
  pushSubscriptionSchema,
  pushUnsubscribeSchema,
  rescheduleSchema,
  serviceSchema,
  settingsSchema,
  statusSchema,
} from "../validators/common";
import { z } from "zod";

export const adminRoutes = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60_000,
  limit: 20,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "rate_limited", message: "Muitas tentativas de login. Aguarde e tente novamente." },
});

adminRoutes.post("/auth/login", loginLimiter, validate({ body: loginSchema }), login);
adminRoutes.post("/auth/logout", logout);

adminRoutes.use(requireAdmin);
adminRoutes.get("/auth/me", me);

adminRoutes.get("/push/config", getPushConfig);
adminRoutes.post("/push/subscriptions", validate({ body: pushSubscriptionSchema }), subscribePush);
adminRoutes.delete("/push/subscriptions", validate({ body: pushUnsubscribeSchema }), unsubscribePush);
adminRoutes.post("/push/test", testPush);

adminRoutes.get("/dashboard", validate({ query: z.object({ date: dateSchema.optional() }) }), getDashboard);
adminRoutes.get(
  "/agenda",
  validate({
    query: z.object({
      date: dateSchema.optional(),
      serviceId: z.union([z.literal("all"), z.coerce.number().int().positive()]).optional(),
    }),
  }),
  getAgenda,
);
adminRoutes.get(
  "/appointments",
  validate({ query: z.object({ from: dateSchema.optional(), to: dateSchema.optional(), status: z.string().optional() }) }),
  listAppointments,
);
adminRoutes.post("/appointments", validate({ body: publicAppointmentSchema }), createAdminAppointment);
adminRoutes.delete("/appointments", deleteAllAppointments);
adminRoutes.get("/appointments/:id", validate({ params: idParamSchema }), getAppointment);
adminRoutes.get(
  "/appointments/:id/whatsapp",
  validate({ params: idParamSchema }),
  getWhatsAppConfirmation,
);
adminRoutes.patch(
  "/appointments/:id/status",
  validate({ params: idParamSchema, body: statusSchema }),
  updateAppointmentStatus,
);
adminRoutes.patch(
  "/appointments/:id/reschedule",
  validate({ params: idParamSchema, body: rescheduleSchema }),
  reschedule,
);

adminRoutes.get("/services", listServices);
adminRoutes.post("/services", validate({ body: serviceSchema }), createService);
adminRoutes.patch(
  "/services/:id",
  validate({ params: idParamSchema, body: serviceSchema.partial() }),
  updateService,
);
adminRoutes.delete("/services/:id", validate({ params: idParamSchema }), deleteService);

adminRoutes.get("/posts", listPosts);
adminRoutes.get("/posts/:id", validate({ params: idParamSchema }), getPost);
adminRoutes.post("/posts", validate({ body: postSchema }), createPost);
adminRoutes.patch(
  "/posts/:id",
  validate({ params: idParamSchema, body: postSchema.partial() }),
  updatePost,
);
adminRoutes.delete("/posts/:id", validate({ params: idParamSchema }), deletePost);
adminRoutes.get("/categories", listCategories);
adminRoutes.post("/categories", validate({ body: categorySchema }), createCategory);
adminRoutes.delete("/categories/:id", validate({ params: idParamSchema }), deleteCategory);

adminRoutes.get("/customers", listCustomers);
adminRoutes.get("/customers/:id", validate({ params: idParamSchema }), getCustomer);
adminRoutes.patch("/customers/:id", validate({ params: idParamSchema }), updateCustomer);
adminRoutes.delete("/customers/:id", validate({ params: idParamSchema }), deleteCustomer);

adminRoutes.get("/settings", getSettingsAdmin);
adminRoutes.put("/settings", validate({ body: settingsSchema }), updateSettings);

adminRoutes.post("/uploads/image", receiveImage, validateUploadedImage, uploadImage);
adminRoutes.get("/gallery", listGalleryAdmin);
adminRoutes.put("/gallery/reorder", validate({ body: galleryReorderSchema }), reorderGallery);
adminRoutes.post("/gallery", validate({ body: galleryImageSchema }), createGalleryImage);
adminRoutes.patch(
  "/gallery/:id",
  validate({ params: idParamSchema, body: galleryImageSchema.partial() }),
  updateGalleryImage,
);
adminRoutes.delete("/gallery/:id", validate({ params: idParamSchema }), deleteGalleryImage);
adminRoutes.put("/hours", validate({ body: hoursSchema }), updateHours);
adminRoutes.get("/blocked-periods", listBlockedPeriods);
adminRoutes.post("/blocked-periods", validate({ body: blockedPeriodSchema }), createBlockedPeriod);
adminRoutes.delete(
  "/blocked-periods/:id",
  validate({ params: idParamSchema }),
  deleteBlockedPeriod,
);
