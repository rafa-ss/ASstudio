import { formatPhone } from "../services/api";

const TIMEZONE = "America/Belem";

export function todayISO(timeZone = TIMEZONE) {
  return new Date().toLocaleDateString("en-CA", { timeZone });
}

export function formatDate(value: string | Date, withWeekday = false) {
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: TIMEZONE,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    ...(withWeekday ? { weekday: "short" } : {}),
  }).format(new Date(value));
}

export function formatTime(value: string | Date) {
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export function formatDateTime(value: string | Date) {
  return `${formatDate(value)} às ${formatTime(value)}`;
}

export { formatPhone };
