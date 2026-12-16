import { createHash } from "node:crypto";
import { sendNotification, setVapidDetails } from "web-push";
import { DateTime } from "luxon";
import { env } from "../config/env";
import { prisma } from "../lib/prisma";
import { getSettings } from "./settings.service";

export interface BrowserPushSubscription {
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
}

export interface PushPayload {
  title: string;
  body: string;
  url?: string;
  tag?: string;
}

let enabled = Boolean(env.VAPID_PUBLIC_KEY && env.VAPID_PRIVATE_KEY);

if (enabled) {
  try {
    setVapidDetails(
      env.VAPID_SUBJECT,
      env.VAPID_PUBLIC_KEY!,
      env.VAPID_PRIVATE_KEY!,
    );
  } catch (error) {
    enabled = false;
    console.error("[push] Chaves VAPID inválidas. As notificações ficarão desativadas.", error);
  }
}

export function webPushEnabled() {
  return enabled;
}

export function webPushPublicKey() {
  return enabled ? env.VAPID_PUBLIC_KEY! : null;
}

function endpointHash(endpoint: string) {
  return createHash("sha256").update(endpoint).digest("hex");
}

export async function savePushSubscription(
  adminId: number,
  subscription: BrowserPushSubscription,
  userAgent?: string,
) {
  const hash = endpointHash(subscription.endpoint);
  await prisma.pushSubscription.upsert({
    where: { endpointHash: hash },
    update: {
      adminId,
      endpoint: subscription.endpoint,
      p256dh: subscription.keys.p256dh,
      auth: subscription.keys.auth,
      userAgent: userAgent?.slice(0, 500),
    },
    create: {
      adminId,
      endpoint: subscription.endpoint,
      endpointHash: hash,
      p256dh: subscription.keys.p256dh,
      auth: subscription.keys.auth,
      userAgent: userAgent?.slice(0, 500),
    },
  });
}

export async function removePushSubscription(adminId: number, endpoint: string) {
  await prisma.pushSubscription.deleteMany({
    where: { adminId, endpointHash: endpointHash(endpoint) },
  });
}

export async function sendAdminPush(payload: PushPayload, adminId?: number) {
  if (!enabled) return { sent: 0, failed: 0, disabled: true };

  const subscriptions = await prisma.pushSubscription.findMany({
    where: adminId ? { adminId } : undefined,
  });

  let sent = 0;
  let failed = 0;

  await Promise.all(
    subscriptions.map(async (subscription) => {
      try {
        await sendNotification(
          {
            endpoint: subscription.endpoint,
            keys: { p256dh: subscription.p256dh, auth: subscription.auth },
          },
          JSON.stringify(payload),
          { TTL: 120, urgency: "high" },
        );
        sent += 1;
      } catch (error) {
        failed += 1;
        const statusCode = typeof error === "object" && error && "statusCode" in error
          ? Number(error.statusCode)
          : 0;
        if (statusCode === 404 || statusCode === 410) {
          await prisma.pushSubscription.delete({ where: { id: subscription.id } }).catch(() => undefined);
        }
      }
    }),
  );

  return { sent, failed, disabled: false };
}

export async function notifyNewAppointment(appointment: {
  id: number;
  startAt: Date;
  customer: { name: string };
  service: { name: string };
}) {
  if (!enabled) return;

  const settings = await getSettings();
  const zone = settings.timezone || "America/Belem";
  const start = DateTime.fromJSDate(appointment.startAt).setZone(zone);

  await sendAdminPush({
    title: "Novo agendamento",
    body: `${appointment.customer.name} · ${appointment.service.name} · ${start.toFormat("dd/MM 'às' HH:mm")}`,
    url: "/admin/agendamentos",
    tag: `appointment-${appointment.id}`,
  });
}