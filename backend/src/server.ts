import { createServer } from "node:http";
import { createApp } from "./app";
import { env } from "./config/env";
import { initRealtime } from "./realtime";
import { startAppointmentAutoComplete } from "./services/appointment-status.service";

const app = createApp();
const server = createServer(app);

initRealtime(server);

server.listen(env.PORT, "0.0.0.0", () => {
  console.log(`[api] AS Studio API ouvindo em http://localhost:${env.PORT}/api/v1`);
  console.log(`[api] Ambiente: ${env.NODE_ENV} | Timezone de apresentação: ${env.APP_TIMEZONE}`);
  console.log("[api] Socket.IO autenticado para o painel administrativo.");
  startAppointmentAutoComplete();
  console.log("[api] Conclusão automática de atendimentos encerrados ativada.");
});
