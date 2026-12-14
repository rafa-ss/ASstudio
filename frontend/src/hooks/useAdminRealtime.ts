import { useEffect } from "react";
import { io } from "socket.io-client";

export function useAdminRealtime(onEvent: (event: string, payload: unknown) => void) {
  useEffect(() => {
    const socket = io({ path: "/socket.io", withCredentials: true, transports: ["websocket", "polling"] });
    const created = (payload: unknown) => onEvent("appointment:created", payload);
    const updated = (payload: unknown) => onEvent("appointment:updated", payload);
    socket.on("appointment:created", created);
    socket.on("appointment:updated", updated);
    return () => {
      socket.off("appointment:created", created);
      socket.off("appointment:updated", updated);
      socket.disconnect();
    };
  }, [onEvent]);
}
