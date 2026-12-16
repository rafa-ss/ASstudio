import { useCallback, useEffect, useState } from "react";
import { Bell, BellRing, Send } from "lucide-react";
import { Button } from "../ui/Button";
import { useToast } from "./Toast";
import {
  disablePush,
  enablePush,
  getPushStatus,
  sendTestPush,
  type PushStatus,
} from "../../services/push";

export function PushNotificationsCard() {
  const [status, setStatus] = useState<PushStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const { notify } = useToast();

  const refresh = useCallback(async () => {
    try {
      setStatus(await getPushStatus());
    } catch (error) {
      notify(error instanceof Error ? error.message : "Erro ao consultar notificações.", "error");
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function activate() {
    setBusy(true);
    try {
      await enablePush();
      await refresh();
      notify("Notificações ativadas neste aparelho.");
    } catch (error) {
      notify(error instanceof Error ? error.message : "Não foi possível ativar as notificações.", "error");
    } finally {
      setBusy(false);
    }
  }

  async function deactivate() {
    setBusy(true);
    try {
      await disablePush();
      await refresh();
      notify("Notificações desativadas neste aparelho.");
    } catch (error) {
      notify(error instanceof Error ? error.message : "Não foi possível desativar as notificações.", "error");
    } finally {
      setBusy(false);
    }
  }

  async function test() {
    setBusy(true);
    try {
      const result = await sendTestPush();
      if (result.sent > 0) notify("Aviso de teste enviado aos aparelhos ativados.");
      else notify("Nenhum aparelho ativo recebeu o teste. Reative as notificações.", "error");
    } catch (error) {
      notify(error instanceof Error ? error.message : "Não foi possível enviar o teste.", "error");
    } finally {
      setBusy(false);
    }
  }

  const active = Boolean(status?.subscribed && status.permission === "granted");
  const unavailable = Boolean(status && (!status.supported || !status.serverEnabled));

  return (
    <section className="border border-cream/25 bg-cream/[0.05] p-5 sm:p-6">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-4">
          <span className="grid h-11 w-11 shrink-0 place-items-center border border-cream/35 text-cream">
            {active ? <BellRing className="h-5 w-5" /> : <Bell className="h-5 w-5" />}
          </span>
          <div>
            <p className="text-[0.6rem] font-semibold uppercase tracking-luxe text-cream">Avisos automáticos</p>
            <h2 className="mt-1 font-display text-2xl text-bone">Novos agendamentos neste aparelho</h2>
            <p className="mt-2 max-w-2xl text-xs leading-relaxed text-mist">
              Ative no PC e no celular para receber um aviso quando um cliente solicitar um horário.
              O som e a vibração seguem as configurações do aparelho.
            </p>
            {!loading && status && !status.supported && (
              <p className="mt-2 text-xs text-amber-200">
                Este navegador não suporta Web Push. No iPhone, instale o painel na Tela de Início pelo Safari.
              </p>
            )}
            {!loading && status && status.supported && !status.serverEnabled && (
              <p className="mt-2 text-xs text-amber-200">
                Falta configurar as chaves VAPID no servidor para liberar os avisos.
              </p>
            )}
            {!loading && status?.permission === "denied" && (
              <p className="mt-2 text-xs text-amber-200">
                As notificações estão bloqueadas neste navegador. Libere a permissão nas configurações do site.
              </p>
            )}
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap gap-2">
          {active ? (
            <>
              <Button size="md" variant="outline" disabled={busy} onClick={test}>
                <Send className="h-4 w-4" /> Enviar teste
              </Button>
              <Button size="md" variant="ghost" disabled={busy} onClick={deactivate}>
                Desativar
              </Button>
            </>
          ) : (
            <Button size="md" disabled={busy || loading || unavailable} onClick={activate}>
              <Bell className="h-4 w-4" /> {busy ? "Ativando..." : "Ativar neste aparelho"}
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}