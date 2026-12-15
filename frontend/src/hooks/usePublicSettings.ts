import { useEffect, useState } from "react";
import { apiGet } from "../services/api";
import type { BusinessHour, PublicSettings } from "../types/domain";

interface Bootstrap {
  settings: PublicSettings;
  hours: BusinessHour[];
}

let cache: Bootstrap | null = null;
const listeners = new Set<(data: Bootstrap) => void>();

export async function refreshPublicSettings() {
  const response = await apiGet<Bootstrap>("/public/bootstrap");
  cache = response;
  listeners.forEach((listener) => listener(response));
  return response;
}

export function usePublicSettings() {
  const [data, setData] = useState<Bootstrap | null>(cache);

  useEffect(() => {
    listeners.add(setData);
    if (cache) {
      setData(cache);
      return () => listeners.delete(setData);
    }
    let active = true;
    apiGet<Bootstrap>("/public/bootstrap")
      .then((response) => {
        cache = response;
        if (active) setData(response);
      })
      .catch(() => undefined);
    return () => {
      active = false;
      listeners.delete(setData);
    };
  }, []);

  return data;
}