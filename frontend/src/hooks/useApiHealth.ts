import { useEffect, useState } from "react";
import { getHealth, type HealthResponse } from "../services/api";

type HealthState =
  | { status: "loading" }
  | { status: "online"; data: HealthResponse }
  | { status: "offline" };

export function useApiHealth() {
  const [state, setState] = useState<HealthState>({ status: "loading" });

  useEffect(() => {
    const controller = new AbortController();

    getHealth(controller.signal)
      .then((data) => setState({ status: "online", data }))
      .catch(() => {
        if (!controller.signal.aborted) setState({ status: "offline" });
      });

    return () => controller.abort();
  }, []);

  return state;
}
