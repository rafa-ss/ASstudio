import { useCallback, useEffect, useState } from "react";
import { Search, Trash2 } from "lucide-react";
import { apiGet, apiRequest } from "../../services/api";
import type { Customer } from "../../types/domain";
import { Modal } from "../../components/admin/Modal";
import { Button } from "../../components/ui/Button";
import { AppointmentBadge } from "../../components/admin/StatusBadge";
import { useToast } from "../../components/admin/Toast";
import { formatDate, formatDateTime, formatPhone } from "../../lib/format";

export function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Customer | null>(null);
  const [form, setForm] = useState({ name: "", phone: "", email: "", notes: "" });
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const { notify } = useToast();

  const load = useCallback(async () => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    const data = await apiGet<{ customers: Customer[] }>(`/admin/customers?${params}`);
    setCustomers(data.customers);
  }, [search]);

  useEffect(() => {
    const timer = window.setTimeout(() => void load().catch((error) => notify(error.message, "error")), 250);
    return () => window.clearTimeout(timer);
  }, [load, notify]);

  async function openCustomer(customer: Customer) {
    const data = await apiGet<{ customer: Customer }>(`/admin/customers/${customer.id}`);
    setSelected(data.customer);
    setForm({
      name: data.customer.name,
      phone: data.customer.phone,
      email: data.customer.email ?? "",
      notes: data.customer.notes ?? "",
    });
  }

  async function save() {
    if (!selected) return;
    setSaving(true);
    try {
      await apiRequest(`/admin/customers/${selected.id}`, {
        method: "PATCH",
        body: { name: form.name, phone: form.phone, email: form.email || null, notes: form.notes || null },
      });
      notify("Cliente atualizado.");
      setSelected(null);
      await load();
    } catch (error) {
      notify(error instanceof Error ? error.message : "Erro ao salvar cliente.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function remove(customer: Customer) {
    const appointmentsCount = customer._count?.appointments ?? 0;
    if (appointmentsCount > 0) {
      notify(
        `Este cliente possui ${appointmentsCount} agendamento(s). O cadastro não pode ser excluído para preservar o histórico.`,
        "error",
      );
      return;
    }
    if (!window.confirm(`Excluir o cliente "${customer.name}"? Essa ação não pode ser desfeita.`)) return;

    setDeleting(true);
    try {
      await apiRequest(`/admin/customers/${customer.id}`, { method: "DELETE" });
      notify("Cliente excluído.");
      if (selected?.id === customer.id) setSelected(null);
      await load();
    } catch (error) {
      notify(error instanceof Error ? error.message : "Erro ao excluir cliente.", "error");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-7">
      <div>
        <p className="text-[0.62rem] font-semibold uppercase tracking-luxe text-cream">Relacionamento</p>
        <h1 className="mt-2 font-display text-4xl text-bone">Clientes</h1>
        <p className="mt-2 text-sm text-mist">Pesquise clientes e consulte o histórico de atendimentos.</p>
      </div>

      <div className="flex items-center gap-3 border border-white/[0.08] bg-ink-900 px-4">
        <Search className="h-4 w-4 text-cream" />
        <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar por nome ou telefone..." className="h-12 flex-1 bg-transparent text-sm text-bone outline-none" />
      </div>

      <div className="overflow-x-auto border border-white/[0.08] bg-ink-900">
        <table className="w-full min-w-[640px] text-left">
          <thead className="border-b border-white/[0.08] text-[0.58rem] uppercase tracking-luxe text-mist">
            <tr>
              <th className="px-5 py-4 font-medium">Nome</th>
              <th className="px-5 py-4 font-medium">WhatsApp</th>
              <th className="px-5 py-4 font-medium">Atendimentos</th>
              <th className="px-5 py-4 font-medium">Cadastro</th>
              <th className="px-5 py-4 text-right font-medium">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.06]">
            {customers.map((customer) => (
              <tr key={customer.id} onClick={() => void openCustomer(customer)} className="cursor-pointer transition-colors hover:bg-white/[0.025]">
                <td className="px-5 py-4 text-sm text-bone">{customer.name}</td>
                <td className="px-5 py-4 text-sm text-mist">{formatPhone(customer.phone)}</td>
                <td className="px-5 py-4 text-sm text-mist">{customer._count?.appointments ?? 0}</td>
                <td className="px-5 py-4 text-sm text-mist">{formatDate(customer.createdAt)}</td>
                <td className="px-5 py-4 text-right">
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      void remove(customer);
                    }}
                    disabled={deleting}
                    aria-label={`Excluir cliente ${customer.name}`}
                    title="Excluir cliente"
                    className="inline-grid h-9 w-9 place-items-center border border-white/10 text-mist transition-colors hover:border-red-300/50 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
            {!customers.length && (
              <tr><td colSpan={5} className="px-5 py-12 text-center text-sm text-mist">Nenhum cliente encontrado.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <Modal open={selected !== null} title="Ficha do cliente" onClose={() => setSelected(null)} size="lg">
        {selected && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-[0.6rem] uppercase tracking-luxe text-mist">Nome</span>
                <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="mt-2 w-full border border-white/15 bg-ink px-3 py-2.5 text-sm text-bone" />
              </label>
              <label className="block">
                <span className="text-[0.6rem] uppercase tracking-luxe text-mist">WhatsApp</span>
                <input value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} className="mt-2 w-full border border-white/15 bg-ink px-3 py-2.5 text-sm text-bone" />
              </label>
              <label className="block sm:col-span-2">
                <span className="text-[0.6rem] uppercase tracking-luxe text-mist">E-mail (opcional)</span>
                <input value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className="mt-2 w-full border border-white/15 bg-ink px-3 py-2.5 text-sm text-bone" />
              </label>
              <label className="block sm:col-span-2">
                <span className="text-[0.6rem] uppercase tracking-luxe text-mist">Observações internas</span>
                <textarea value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} rows={3} className="mt-2 w-full border border-white/15 bg-ink px-3 py-2.5 text-sm text-bone" />
              </label>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button disabled={saving || deleting} onClick={save}>{saving ? "Salvando..." : "Salvar alterações"}</Button>
              <Button
                variant="outline"
                disabled={saving || deleting}
                onClick={() => void remove(selected)}
                className="border-red-300/40 text-red-200 hover:border-red-300 hover:bg-red-300/10"
              >
                <Trash2 className="h-4 w-4" /> {deleting ? "Excluindo..." : "Excluir cliente"}
              </Button>
            </div>
            {(selected._count?.appointments ?? 0) > 0 && (
              <p className="text-xs leading-relaxed text-mist">
                Este cliente possui histórico de atendimentos. Para preservá-lo, o cadastro não pode ser excluído.
              </p>
            )}

            <div>
              <h3 className="text-[0.62rem] font-semibold uppercase tracking-luxe text-cream">Histórico de atendimentos</h3>
              <div className="mt-3 divide-y divide-white/[0.06] border border-white/[0.08]">
                {selected.appointments?.map((appointment) => (
                  <div key={appointment.id} className="flex items-center justify-between gap-3 p-4">
                    <div>
                      <p className="text-sm text-bone">{appointment.service.name}</p>
                      <p className="mt-1 text-xs text-mist">{formatDateTime(appointment.startAt)}</p>
                    </div>
                    <AppointmentBadge status={appointment.status} />
                  </div>
                ))}
                {!selected.appointments?.length && <p className="p-6 text-center text-sm text-mist">Sem atendimentos registrados.</p>}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
