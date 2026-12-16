import { apiGet, apiRequest } from "./api";

interface PushConfig {
  enabled: boolean;
  publicKey: string | null;
}

export interface PushStatus {
  supported: boolean;
  secureContext: boolean;
  permission: NotificationPermission | "unsupported";
  subscribed: boolean;
  serverEnabled: boolean;
}

function urlBase64ToUint8Array(value: string) {
  const padding = "=".repeat((4 - (value.length % 4)) % 4);
  const base64 = (value + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = window.atob(base64);
  return Uint8Array.from(raw, (character) => character.charCodeAt(0));
}

export function pushSupported() {
  return "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
}

async function registration() {
  const existing = await navigator.serviceWorker.getRegistration("/sw.js");
  return existing ?? navigator.serviceWorker.register("/sw.js");
}

export async function getPushStatus(): Promise<PushStatus> {
  const supported = pushSupported();
  const config = await apiGet<PushConfig>("/admin/push/config");

  if (!supported) {
    return {
      supported: false,
      secureContext: window.isSecureContext,
      permission: "unsupported",
      subscribed: false,
      serverEnabled: config.enabled,
    };
  }

  const worker = await registration();
  const subscription = await worker.pushManager.getSubscription();

  return {
    supported: true,
    secureContext: window.isSecureContext,
    permission: Notification.permission,
    subscribed: Boolean(subscription),
    serverEnabled: config.enabled,
  };
}

export async function enablePush() {
  if (!pushSupported()) throw new Error("Este navegador não oferece suporte a notificações push.");
  if (!window.isSecureContext) throw new Error("As notificações exigem uma conexão HTTPS.");

  const config = await apiGet<PushConfig>("/admin/push/config");
  if (!config.enabled || !config.publicKey) {
    throw new Error("As notificações ainda não foram configuradas no servidor.");
  }

  const worker = await registration();
  const permission = await Notification.requestPermission();
  if (permission !== "granted") {
    throw new Error("Permissão de notificação não concedida. Libere o aviso nas configurações do navegador.");
  }

  const previous = await worker.pushManager.getSubscription();
  if (previous) await previous.unsubscribe();

  const subscription = await worker.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: urlBase64ToUint8Array(config.publicKey),
  });

  await apiRequest("/admin/push/subscriptions", {
    method: "POST",
    body: { subscription: subscription.toJSON() },
  });
}

export async function disablePush() {
  if (!pushSupported()) return;

  const worker = await registration();
  const subscription = await worker.pushManager.getSubscription();
  if (!subscription) return;

  const endpoint = subscription.endpoint;
  await subscription.unsubscribe();
  await apiRequest("/admin/push/subscriptions", {
    method: "DELETE",
    body: { endpoint },
  });
}

export async function sendTestPush() {
  return apiRequest<{ sent: number; failed: number; disabled: boolean }>("/admin/push/test", {
    method: "POST",
  });
}