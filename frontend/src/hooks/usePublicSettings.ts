import { useEffect, useState } from "react";
import { apiGet } from "../services/api";
import type { BusinessHour, PublicSettings } from "../types/domain";

interface Bootstrap {
  settings: PublicSettings;
  hours: BusinessHour[];
}

let cache: Bootstrap | null = null;

export function usePublicSettings() {
  const [data, setData] = useState<Bootstrap | null>(cache);

  useEffect(() => {
    if (cache) return;
    let active = true;
    apiGet<Bootstrap>("/public/bootstrap")
      .then((response) => {
        cache = response;
        if (active) setData(response);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  return data;
}
