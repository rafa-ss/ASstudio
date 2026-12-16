import type { Request, Response } from "express";
import { asyncHandler } from "../lib/async-handler";
import { badRequest } from "../lib/http-error";
import {
  removePushSubscription,
  savePushSubscription,
  sendAdminPush,
  webPushEnabled,
  webPushPublicKey,
  type BrowserPushSubscription,
} from "../services/push.service";

export const getPushConfig = asyncHandler(async (_request: Request, response: Response) => {
  response.json({
    enabled: webPushEnabled(),
    publicKey: webPushPublicKey(),
  });
});

export const subscribePush = asyncHandler(async (request: Request, response: Response) => {
  if (!webPushEnabled()) throw badRequest("As notificações ainda não foram configuradas no servidor.");

  const subscription = request.body.subscription as BrowserPushSubscription;
  await savePushSubscription(
    request.admin!.id,
    subscription,
    request.header("user-agent") || undefined,
  );
  response.status(201).json({ subscribed: true });
});

export const unsubscribePush = asyncHandler(async (request: Request, response: Response) => {
  await removePushSubscription(request.admin!.id, request.body.endpoint);
  response.json({ subscribed: false });
});

export const testPush = asyncHandler(async (request: Request, response: Response) => {
  if (!webPushEnabled()) throw badRequest("As notificações ainda não foram configuradas no servidor.");

  const result = await sendAdminPush(
    {
      title: "Notificações ativadas",
      body: "Este aparelho está pronto para avisar sobre novos agendamentos.",
      url: "/admin/agendamentos",
      tag: "push-test",
    },
    request.admin!.id,
  );

  response.json(result);
});