import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Paperclip, Plus, QrCode, RefreshCw, Send } from "lucide-react";
import { toast } from "sonner";
import { easyhostDetail, easyhostList, easyhostWhatsAppAction } from "@/lib/easyhost.functions";
import {
  parseRecipientList,
  requiresInstanceConfirmation,
  type EasyhostMessage,
  type EasyhostPurchase,
  type EasyhostWhatsAppInstance,
  type JsonObject,
  type WhatsAppAction,
} from "@/lib/easyhost-types";
import {
  DetailModal,
  PaginationBar,
  PurchaseResultAlert,
  SearchFilterBar,
  StatusBadge,
} from "./EasyhostPrimitives";

export function WhatsAppPanel() {
  const [subTab, setSubTab] = useState<"instances" | "send" | "messages">("instances");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [purchase, setPurchase] = useState<EasyhostPurchase | null>(null);
  const [qrState, setQrState] = useState<{ name: string; state?: string; qr?: string | null; pairing_code?: string | null } | null>(null);
  const [detail, setDetail] = useState<{ title: string; data: JsonObject } | null>(null);

  const [newInstanceName, setNewInstanceName] = useState("");
  const [selectedInstanceId, setSelectedInstanceId] = useState("");
  const [toRaw, setToRaw] = useState("");
  const [content, setContent] = useState("");
  const [attachment, setAttachment] = useState<{ name: string; mime: string; base64: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const listFn = useServerFn(easyhostList);
  const detailFn = useServerFn(easyhostDetail);
  const waActionFn = useServerFn(easyhostWhatsAppAction);
  const queryClient = useQueryClient();

  const instancesQuery = useQuery({
    queryKey: ["easyhost", "whatsapp/instances"],
    queryFn: () => listFn({ data: { resource: "whatsapp/instances", page: 1 } }),
  });

  const messagesQuery = useQuery({
    queryKey: ["easyhost", "whatsapp/messages", q, page],
    queryFn: () => listFn({ data: { resource: "whatsapp/messages", q: q || undefined, page } }),
    enabled: subTab === "messages",
  });

  const instances = (instancesQuery.data?.data ?? []) as unknown as EasyhostWhatsAppInstance[];

  async function handleBuyInstance(e: React.FormEvent) {
    e.preventDefault();
    if (newInstanceName.trim().length < 2) {
      toast.error("Indique o nome da instância WhatsApp.");
      return;
    }
    setBusy(true);
    try {
      const res = (await waActionFn({ data: { op: "buyInstance", name: newInstanceName.trim() } })) as unknown as EasyhostPurchase;
      setPurchase(res);
      setNewInstanceName("");
      toast.success("Fatura Zumbo gerada para nova instância WhatsApp.");
      await instancesQuery.refetch();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao comprar instância.");
    } finally {
      setBusy(false);
    }
  }

  async function handleInstanceAction(inst: EasyhostWhatsAppInstance, action: WhatsAppAction) {
    let confirmation: string | undefined;
    if (requiresInstanceConfirmation(action)) {
      const typed = window.prompt(`Para confirmar "${action}", escreva o nome exacto da instância: ${inst.name}`);
      if (typed !== inst.name) {
        toast.error("Confirmação cancelada: o nome digitado não coincide.");
        return;
      }
      confirmation = typed;
    }
    setBusy(true);
    try {
      const res = (await waActionFn({
        data: { op: "instanceAction", id: inst.id, action, ...(confirmation ? { confirmation } : {}) },
      })) as { state?: string; qr?: string | null; pairing_code?: string | null };
      toast.success(`Instância ${inst.name}: ${res.state || action}`);
      if (res.qr || res.pairing_code || action === "connect") {
        setQrState({ name: inst.name, ...res });
      }
      await instancesQuery.refetch();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao executar acção na instância.");
    } finally {
      setBusy(false);
    }
  }

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) {
      setAttachment(null);
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error("O anexo WhatsApp não pode exceder 10 MB.");
      e.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      const base64 = result.includes(",") ? (result.split(",")[1] ?? "") : result;
      setAttachment({ name: file.name, mime: file.type || "application/octet-stream", base64 });
    };
    reader.readAsDataURL(file);
  }

  async function handleSendWhatsApp(e: React.FormEvent) {
    e.preventDefault();
    const recipients = parseRecipientList(toRaw);
    const instanceId = selectedInstanceId || instances[0]?.id || "";
    if (!instanceId || recipients.length === 0 || !content.trim()) {
      toast.error("Seleccione a instância, pelo menos um destinatário e a mensagem.");
      return;
    }
    setBusy(true);
    try {
      const to = recipients.length === 1 ? recipients[0]! : recipients;
      await waActionFn({
        data: {
          op: "send",
          instance_id: instanceId,
          to,
          content: content.trim(),
          ...(attachment ? { attachment } : {}),
        },
      });
      toast.success(`WhatsApp enviado para ${recipients.length} destinatário(s).`);
      setContent("");
      setAttachment(null);
      await queryClient.invalidateQueries({ queryKey: ["easyhost", "whatsapp/messages"] });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao enviar WhatsApp.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 border-b border-border pb-3">
        {([
          ["instances", "Instâncias"],
          ["send", "Enviar WhatsApp"],
          ["messages", "Mensagens"],
        ] as const).map(([id, label]) => (
          <button key={id} type="button" onClick={() => setSubTab(id)} className={`rounded-md px-3 py-1.5 text-sm font-medium ${subTab === id ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:bg-accent"}`}>
            {label}
          </button>
        ))}
      </div>

      <PurchaseResultAlert purchase={purchase} onDismiss={() => setPurchase(null)} />

      {qrState && (
        <div className="rounded-lg border border-primary/30 bg-surface p-4 text-sm">
          <div className="flex items-center justify-between">
            <p className="font-semibold text-foreground">Ligação WhatsApp — {qrState.name} ({qrState.state || "pendente"})</p>
            <button type="button" onClick={() => setQrState(null)} className="text-xs text-muted-foreground hover:text-foreground">Fechar</button>
          </div>
          {qrState.pairing_code && <p className="mt-2 font-mono text-base font-bold text-primary">Código de emparelhamento: {qrState.pairing_code}</p>}
          {qrState.qr && (
            qrState.qr.startsWith("data:image") ? (
              <img src={qrState.qr} alt="QR Code WhatsApp" className="mt-3 h-48 w-48 rounded border border-border bg-card p-1" />
            ) : (
              <pre className="mt-2 overflow-x-auto rounded bg-card p-2 text-xs">{qrState.qr}</pre>
            )
          )}
        </div>
      )}

      {subTab === "instances" && (
        <div className="space-y-4">
          <form onSubmit={handleBuyInstance} className="flex flex-wrap gap-2 rounded-lg border border-border bg-surface p-3">
            <input value={newInstanceName} onChange={(e) => setNewInstanceName(e.target.value)} placeholder="Nome da nova instância mensal (Zumbo)" className="min-w-[220px] flex-1 rounded border border-input bg-background px-2.5 py-1.5 text-sm" />
            <button type="submit" disabled={busy} className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3.5 py-1.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50"><Plus className="h-4 w-4" /> Comprar instância</button>
            <button type="button" onClick={() => void instancesQuery.refetch()} className="inline-flex items-center gap-1 rounded-md border border-border bg-card px-3 py-1.5 text-sm"><RefreshCw className="h-3.5 w-3.5" /> Actualizar</button>
          </form>

          <div className="grid gap-3">
            {instances.length === 0 ? (
              <p className="rounded-lg border border-border bg-card p-6 text-center text-sm text-muted-foreground">Sem instâncias WhatsApp activas.</p>
            ) : instances.map((inst) => (
              <div key={inst.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card p-4">
                <div>
                  <p className="font-semibold text-foreground">{inst.name}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <StatusBadge value={inst.status} />
                    <StatusBadge value={inst.connection_state} />
                    {inst.next_due && <span>Validade: {inst.next_due}</span>}
                    {inst.error && <span className="text-destructive">{inst.error}</span>}
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button type="button" disabled={busy} onClick={() => void handleInstanceAction(inst, "state")} className="rounded border border-border px-2.5 py-1 text-xs font-medium hover:bg-accent">Estado</button>
                  <button type="button" disabled={busy} onClick={() => void handleInstanceAction(inst, "connect")} className="inline-flex items-center gap-1 rounded bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground hover:bg-primary/90"><QrCode className="h-3.5 w-3.5" /> Ligar / QR</button>
                  <button type="button" disabled={busy} onClick={() => void handleInstanceAction(inst, "restart")} className="rounded border border-border px-2.5 py-1 text-xs font-medium hover:bg-accent">Reiniciar</button>
                  <button type="button" disabled={busy} onClick={() => void handleInstanceAction(inst, "disconnect")} className="rounded border border-destructive/40 px-2.5 py-1 text-xs font-medium text-destructive hover:bg-destructive/10">Desligar</button>
                  <button type="button" disabled={busy} onClick={() => void handleInstanceAction(inst, "recreate")} className="rounded border border-destructive/40 px-2.5 py-1 text-xs font-medium text-destructive hover:bg-destructive/10">Recriar</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {subTab === "send" && (
        <form onSubmit={handleSendWhatsApp} className="grid gap-3 rounded-lg border border-border bg-card p-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">Instância WhatsApp</label>
            <select value={selectedInstanceId || instances[0]?.id || ""} onChange={(e) => setSelectedInstanceId(e.target.value)} className="w-full rounded border border-input bg-background px-2.5 py-1.5 text-sm">
              {instances.length === 0 && <option value="">Nenhuma instância disponível</option>}
              {instances.map((i) => <option key={i.id} value={i.id}>{i.name} ({i.connection_state || i.status})</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">Destinatários</label>
            <textarea rows={2} value={toRaw} onChange={(e) => setToRaw(e.target.value)} placeholder="+258842828600" className="w-full rounded border border-input bg-background px-2.5 py-1.5 text-sm" />
          </div>
          <div>
            <div className="mb-1 flex justify-between text-xs text-muted-foreground">
              <label className="font-medium">Mensagem (até 1000 caracteres · {"{nome}"} / {"{telefone}"})</label>
              <span>{content.length}/1000</span>
            </div>
            <textarea rows={3} maxLength={1000} value={content} onChange={(e) => setContent(e.target.value)} placeholder="Mensagem WhatsApp..." className="w-full rounded border border-input bg-background px-2.5 py-1.5 text-sm" />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-border bg-surface px-3 py-1.5 text-xs font-medium hover:bg-accent">
              <Paperclip className="h-3.5 w-3.5" /> {attachment ? `Anexo: ${attachment.name}` : "Anexar ficheiro (até 10 MB)"}
              <input type="file" onChange={handleFileSelect} className="hidden" />
            </label>
            {attachment && <button type="button" onClick={() => setAttachment(null)} className="text-xs text-destructive hover:underline">Remover anexo</button>}
          </div>
          <div>
            <button type="submit" disabled={busy || instances.length === 0} className="inline-flex items-center gap-1.5 rounded-md bg-whatsapp px-4 py-2 text-sm font-semibold text-whatsapp-foreground hover:opacity-90 disabled:opacity-50">
              <Send className="h-4 w-4" /> Enviar WhatsApp
            </button>
          </div>
        </form>
      )}

      {subTab === "messages" && (
        <div className="space-y-3">
          <SearchFilterBar q={q} onQChange={(v) => { setQ(v); setPage(1); }} onRefresh={() => void messagesQuery.refetch()} loading={messagesQuery.isFetching} extraPlaceholder="Pesquisar destinatário ou mensagem..." />
          <div className="overflow-x-auto rounded-lg border border-border bg-card">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-surface text-xs uppercase text-muted-foreground">
                <tr><th className="px-3 py-2.5">Destinatário</th><th className="px-3 py-2.5">Mensagem</th><th className="px-3 py-2.5">Estado</th><th className="px-3 py-2.5 text-right">Detalhe</th></tr>
              </thead>
              <tbody className="divide-y divide-border">
                {((messagesQuery.data?.data ?? []) as unknown as EasyhostMessage[]).map((m) => (
                  <tr key={m.id}>
                    <td className="px-3 py-2 font-mono text-xs">{m.recipient}</td>
                    <td className="max-w-xs truncate px-3 py-2 text-xs">{m.body}</td>
                    <td className="px-3 py-2"><StatusBadge value={m.status} /></td>
                    <td className="px-3 py-2 text-right">
                      <button type="button" onClick={async () => { const r = await detailFn({ data: { resource: "whatsapp/messages", id: m.id } }); setDetail({ title: `WhatsApp ${m.recipient}`, data: r.data }); }} className="text-xs font-semibold text-primary hover:underline">Ver</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <PaginationBar page={messagesQuery.data?.page ?? page} total={messagesQuery.data?.total ?? 0} perPage={messagesQuery.data?.per_page ?? 20} onPageChange={setPage} />
        </div>
      )}

      <DetailModal title={detail?.title ?? ""} data={detail?.data ?? null} onClose={() => setDetail(null)} />
    </div>
  );
}