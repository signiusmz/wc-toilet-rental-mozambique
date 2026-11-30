import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { FlaskConical, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { easyhostList, easyhostWebhookAction } from "@/lib/easyhost.functions";
import {
  WEBHOOK_EVENTS,
  type EasyhostWebhook,
  type EasyhostWebhookDelivery,
  type WebhookEventName,
} from "@/lib/easyhost-types";
import { PaginationBar, SearchFilterBar, StatusBadge } from "./EasyhostPrimitives";

export function WebhooksPanel() {
  const [subTab, setSubTab] = useState<"webhooks" | "deliveries">("webhooks");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("Integração");
  const [url, setUrl] = useState("");
  const [enabled, setEnabled] = useState(true);
  const [events, setEvents] = useState<WebhookEventName[]>([]);
  const [rotateSecret, setRotateSecret] = useState(false);
  const [revealedSecret, setRevealedSecret] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const listFn = useServerFn(easyhostList);
  const webhookActionFn = useServerFn(easyhostWebhookAction);
  const queryClient = useQueryClient();

  const resource = subTab === "webhooks" ? "webhooks" : "webhooks/deliveries";
  const query = useQuery({
    queryKey: ["easyhost", resource, q, page],
    queryFn: () => listFn({ data: { resource, q: q || undefined, page } }),
  });

  function toggleEvent(ev: WebhookEventName) {
    setEvents((prev) => (prev.includes(ev) ? prev.filter((item) => item !== ev) : [...prev, ev]));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!url.trim().startsWith("https://")) {
      toast.error("Indique um URL HTTPS válido para o webhook.");
      return;
    }
    setBusy(true);
    try {
      const res = (await webhookActionFn({
        data: {
          op: "upsert",
          ...(editingId ? { id: editingId } : {}),
          name: name.trim() || "Integração",
          url: url.trim(),
          enabled,
          events,
          ...(editingId ? { rotate_secret: rotateSecret } : {}),
        },
      })) as { id?: string; secret?: string };
      if (res.secret) setRevealedSecret(res.secret);
      toast.success(editingId ? "Webhook actualizado." : "Webhook criado.");
      setEditingId(null);
      setName("Integração");
      setUrl("");
      setEnabled(true);
      setEvents([]);
      setRotateSecret(false);
      await queryClient.invalidateQueries({ queryKey: ["easyhost", "webhooks"] });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao guardar webhook.");
    } finally {
      setBusy(false);
    }
  }

  async function handleTest(w: EasyhostWebhook) {
    try {
      const res = (await webhookActionFn({ data: { op: "test", id: w.id } })) as { status?: string };
      toast.success(`Teste enviado para ${w.name}: ${res.status || "processado"}`);
      await queryClient.invalidateQueries({ queryKey: ["easyhost", "webhooks/deliveries"] });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao testar webhook.");
    }
  }

  async function handleDelete(w: EasyhostWebhook) {
    if (!window.confirm(`Remover o webhook ${w.name} (${w.url})?`)) return;
    try {
      await webhookActionFn({ data: { op: "delete", id: w.id } });
      toast.success("Webhook removido.");
      await queryClient.invalidateQueries({ queryKey: ["easyhost", "webhooks"] });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao remover webhook.");
    }
  }

  const rows = query.data?.data ?? [];

  return (
    <div className="space-y-4">
      <div className="flex gap-2 border-b border-border pb-3">
        <button type="button" onClick={() => { setSubTab("webhooks"); setPage(1); }} className={`rounded-md px-3 py-1.5 text-sm font-medium ${subTab === "webhooks" ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:bg-accent"}`}>
          Destinos (Webhooks)
        </button>
        <button type="button" onClick={() => { setSubTab("deliveries"); setPage(1); }} className={`rounded-md px-3 py-1.5 text-sm font-medium ${subTab === "deliveries" ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:bg-accent"}`}>
          Histórico de Entregas
        </button>
      </div>

      {revealedSecret && (
        <div className="rounded-md border border-highlight/50 bg-secondary p-4 text-sm">
          <div className="flex items-center justify-between gap-2">
            <p className="font-semibold text-foreground">Segredo HMAC-SHA256 do webhook (mostrado apenas uma vez)</p>
            <button type="button" onClick={() => setRevealedSecret(null)} className="text-xs text-muted-foreground hover:text-foreground">Ocultar</button>
          </div>
          <code className="mt-2 block break-all rounded bg-card p-2 text-xs text-foreground">{revealedSecret}</code>
        </div>
      )}

      {subTab === "webhooks" && (
        <form onSubmit={handleSave} className="space-y-3 rounded-lg border border-border bg-surface p-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nome (ex: ERP)" className="rounded border border-input bg-background px-2.5 py-1.5 text-sm" />
            <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://seu-servidor.com/webhook" className="rounded border border-input bg-background px-2.5 py-1.5 text-sm sm:col-span-2" />
          </div>
          <div>
            <p className="mb-1.5 text-xs font-medium text-muted-foreground">Eventos (deixe vazio para receber todos os eventos)</p>
            <div className="flex flex-wrap gap-1.5">
              {WEBHOOK_EVENTS.map((ev) => (
                <button
                  key={ev}
                  type="button"
                  onClick={() => toggleEvent(ev)}
                  className={`rounded border px-2 py-0.5 text-xs ${events.includes(ev) ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground hover:bg-accent"}`}
                >
                  {ev}
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex items-center gap-2 text-sm">
              <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} /> Activo
            </label>
            {editingId && (
              <label className="inline-flex items-center gap-2 text-sm">
                <input type="checkbox" checked={rotateSecret} onChange={(e) => setRotateSecret(e.target.checked)} /> Rodar segredo
              </label>
            )}
            <button type="submit" disabled={busy} className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3.5 py-1.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50">
              <Plus className="h-4 w-4" /> {editingId ? "Guardar webhook" : "Criar webhook"}
            </button>
            {editingId && (
              <button type="button" onClick={() => { setEditingId(null); setName("Integração"); setUrl(""); setEvents([]); setEnabled(true); setRotateSecret(false); }} className="rounded-md border border-border bg-card px-3 py-1.5 text-sm">Cancelar</button>
            )}
          </div>
        </form>
      )}

      <SearchFilterBar q={q} onQChange={(v) => { setQ(v); setPage(1); }} onRefresh={() => void query.refetch()} loading={query.isFetching} extraPlaceholder={subTab === "webhooks" ? "Pesquisar webhook..." : "Pesquisar evento ou destino..."} />

      <div className="overflow-x-auto rounded-lg border border-border bg-card">
        {subTab === "webhooks" ? (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-surface text-xs uppercase text-muted-foreground">
              <tr><th className="px-3 py-2.5">Nome</th><th className="px-3 py-2.5">URL</th><th className="px-3 py-2.5">Eventos</th><th className="px-3 py-2.5">Estado</th><th className="px-3 py-2.5 text-right">Acções</th></tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.length === 0 ? (
                <tr><td colSpan={5} className="px-3 py-6 text-center text-muted-foreground">Sem webhooks configurados.</td></tr>
              ) : (rows as unknown as EasyhostWebhook[]).map((w) => (
                <tr key={w.id}>
                  <td className="px-3 py-2 font-medium">{w.name}</td>
                  <td className="max-w-xs truncate px-3 py-2 font-mono text-xs" title={w.url}>{w.url}</td>
                  <td className="px-3 py-2 text-xs text-muted-foreground">{w.events.length === 0 ? "Todos" : `${w.events.length} evento(s)`}</td>
                  <td className="px-3 py-2"><StatusBadge value={w.enabled ? "Activo" : "Pausado"} /></td>
                  <td className="px-3 py-2 text-right">
                    <div className="inline-flex gap-1">
                      <button type="button" onClick={() => void handleTest(w)} className="rounded border border-border p-1.5 hover:bg-accent" aria-label="Testar" title="Enviar evento de teste"><FlaskConical className="h-3.5 w-3.5" /></button>
                      <button type="button" onClick={() => { setEditingId(w.id); setName(w.name); setUrl(w.url); setEnabled(w.enabled); setEvents(w.events.filter((e): e is WebhookEventName => (WEBHOOK_EVENTS as readonly string[]).includes(e))); setRotateSecret(false); }} className="rounded border border-border p-1.5 hover:bg-accent" aria-label="Editar"><Pencil className="h-3.5 w-3.5" /></button>
                      <button type="button" onClick={() => void handleDelete(w)} className="rounded border border-border p-1.5 text-destructive hover:bg-destructive/10" aria-label="Eliminar"><Trash2 className="h-3.5 w-3.5" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-surface text-xs uppercase text-muted-foreground">
              <tr><th className="px-3 py-2.5">Evento</th><th className="px-3 py-2.5">Destino</th><th className="px-3 py-2.5">Estado</th><th className="px-3 py-2.5">Tentativas</th><th className="px-3 py-2.5">Erro</th></tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.length === 0 ? (
                <tr><td colSpan={5} className="px-3 py-6 text-center text-muted-foreground">Sem entregas registadas.</td></tr>
              ) : (rows as unknown as EasyhostWebhookDelivery[]).map((d) => (
                <tr key={d.id}>
                  <td className="px-3 py-2 font-mono text-xs">{d.event}</td>
                  <td className="max-w-xs truncate px-3 py-2 font-mono text-xs">{d.destination}</td>
                  <td className="px-3 py-2"><StatusBadge value={d.status} /></td>
                  <td className="px-3 py-2 text-xs">{d.attempts}</td>
                  <td className="max-w-xs truncate px-3 py-2 text-xs text-destructive">{d.error || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <PaginationBar page={query.data?.page ?? page} total={query.data?.total ?? 0} perPage={query.data?.per_page ?? 20} onPageChange={setPage} />
    </div>
  );
}