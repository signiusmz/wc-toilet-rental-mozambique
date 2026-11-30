import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeftRight, Ban, Play, Send, ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import { easyhostDetail, easyhostList, easyhostSmsAction } from "@/lib/easyhost.functions";
import {
  calculateSmsUnits,
  parseRecipientList,
  type EasyhostCampaign,
  type EasyhostMessage,
  type EasyhostPurchase,
  type EasyhostSmsSender,
  type JsonObject,
} from "@/lib/easyhost-types";
import {
  DetailModal,
  PaginationBar,
  PurchaseResultAlert,
  SearchFilterBar,
  StatusBadge,
} from "./EasyhostPrimitives";

export function SmsPanel({
  smsUnits,
  onBalanceChanged,
}: {
  smsUnits: number;
  onBalanceChanged: () => void;
}) {
  const [subTab, setSubTab] = useState<"send" | "campaigns" | "messages" | "senders">("send");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [purchase, setPurchase] = useState<EasyhostPurchase | null>(null);
  const [detail, setDetail] = useState<{ title: string; data: JsonObject } | null>(null);

  const [toRaw, setToRaw] = useState("");
  const [content, setContent] = useState("");
  const [senderId, setSenderId] = useState("");
  const [campaignName, setCampaignName] = useState("");
  const [campaignGroup, setCampaignGroup] = useState("");
  const [campaignDraft, setCampaignDraft] = useState(false);
  const [scheduledAt, setScheduledAt] = useState("");
  const [buyUnits, setBuyUnits] = useState("100");
  const [newSenderName, setNewSenderName] = useState("");
  const [transferFrom, setTransferFrom] = useState("");
  const [transferTo, setTransferTo] = useState("");
  const [transferUnits, setTransferUnits] = useState("10");
  const [busy, setBusy] = useState(false);

  const listFn = useServerFn(easyhostList);
  const detailFn = useServerFn(easyhostDetail);
  const smsActionFn = useServerFn(easyhostSmsAction);
  const queryClient = useQueryClient();

  const sendersQuery = useQuery({
    queryKey: ["easyhost", "sms/senders"],
    queryFn: () => listFn({ data: { resource: "sms/senders", page: 1 } }),
  });

  const activeResource = subTab === "campaigns" ? "sms/campaigns" : subTab === "messages" ? "sms/messages" : null;
  const listQuery = useQuery({
    queryKey: ["easyhost", activeResource, q, page],
    queryFn: () => listFn({ data: { resource: activeResource!, q: q || undefined, page } }),
    enabled: Boolean(activeResource),
  });

  const senders = (sendersQuery.data?.data ?? []) as unknown as EasyhostSmsSender[];
  const unitEstimate = calculateSmsUnits(content);

  async function handleSendSms(e: React.FormEvent) {
    e.preventDefault();
    const recipients = parseRecipientList(toRaw);
    if (recipients.length === 0 || !content.trim()) {
      toast.error("Indique pelo menos um número e o texto do SMS.");
      return;
    }
    setBusy(true);
    try {
      const to = recipients.length === 1 ? recipients[0]! : recipients;
      await smsActionFn({
        data: {
          op: "send",
          to,
          content: content.trim(),
          ...(senderId ? { sender_id: senderId } : {}),
          ...(campaignName.trim() ? { name: campaignName.trim() } : {}),
        },
      });
      toast.success(`SMS enviado para ${recipients.length} destinatário(s).`);
      setContent("");
      onBalanceChanged();
      await queryClient.invalidateQueries({ queryKey: ["easyhost", "sms/messages"] });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao enviar SMS.");
    } finally {
      setBusy(false);
    }
  }

  async function handleCreateCampaign(e: React.FormEvent) {
    e.preventDefault();
    const recipients = parseRecipientList(toRaw);
    if (!campaignName.trim() || !content.trim()) {
      toast.error("Indique o nome e a mensagem da campanha.");
      return;
    }
    if (recipients.length === 0 && !campaignGroup.trim()) {
      toast.error("Indique destinatários ou um grupo de contactos.");
      return;
    }
    setBusy(true);
    try {
      await smsActionFn({
        data: {
          op: "createCampaign",
          name: campaignName.trim(),
          body: content.trim(),
          ...(recipients.length > 0 ? { recipients } : {}),
          ...(campaignGroup.trim() ? { group: campaignGroup.trim() } : {}),
          ...(senderId ? { sender_id: senderId } : {}),
          draft: campaignDraft,
          ...(scheduledAt ? { scheduled_at: new Date(scheduledAt).toISOString() } : {}),
        },
      });
      toast.success(campaignDraft ? "Rascunho de campanha guardado." : "Campanha SMS criada.");
      setCampaignName("");
      setContent("");
      onBalanceChanged();
      await queryClient.invalidateQueries({ queryKey: ["easyhost", "sms/campaigns"] });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao criar campanha.");
    } finally {
      setBusy(false);
    }
  }

  async function handleBuyCredits(e: React.FormEvent) {
    e.preventDefault();
    const units = Number(buyUnits);
    if (!Number.isInteger(units) || units < 1) {
      toast.error("Indique uma quantidade inteira positiva de unidades.");
      return;
    }
    setBusy(true);
    try {
      const res = (await smsActionFn({ data: { op: "buyCredits", units } })) as unknown as EasyhostPurchase;
      setPurchase(res);
      toast.success("Fatura Zumbo gerada para compra de créditos SMS.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao gerar compra de créditos.");
    } finally {
      setBusy(false);
    }
  }

  async function handleBuySender(e: React.FormEvent) {
    e.preventDefault();
    if (newSenderName.trim().length < 2 || newSenderName.trim().length > 11) {
      toast.error("O Sender ID deve ter entre 2 e 11 caracteres.");
      return;
    }
    setBusy(true);
    try {
      const res = (await smsActionFn({ data: { op: "buySender", name: newSenderName.trim() } })) as unknown as EasyhostPurchase;
      setPurchase(res);
      setNewSenderName("");
      toast.success("Pedido de Sender ID criado (sujeito a aprovação após pagamento).");
      await sendersQuery.refetch();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao comprar Sender ID.");
    } finally {
      setBusy(false);
    }
  }

  async function handleTransfer(e: React.FormEvent) {
    e.preventDefault();
    const units = Number(transferUnits);
    if (!transferFrom.trim() || !transferTo.trim() || !Number.isInteger(units) || units < 1) {
      toast.error("Preencha origem, destino e unidades válidas.");
      return;
    }
    setBusy(true);
    try {
      await smsActionFn({ data: { op: "transferUnits", from: transferFrom.trim(), to: transferTo.trim(), units } });
      toast.success("Unidades transferidas.");
      onBalanceChanged();
      await sendersQuery.refetch();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao transferir unidades.");
    } finally {
      setBusy(false);
    }
  }

  async function handleCampaignOp(op: "launchCampaign" | "cancelCampaign", id: string) {
    try {
      await smsActionFn({ data: { op, id } });
      toast.success(op === "launchCampaign" ? "Campanha lançada." : "Mensagens na fila canceladas.");
      await listQuery.refetch();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro na operação da campanha.");
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
        <div className="flex flex-wrap gap-2">
          {([
            ["send", "Enviar SMS"],
            ["campaigns", "Campanhas"],
            ["messages", "Mensagens"],
            ["senders", "Remetentes & Saldo"],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => { setSubTab(id); setPage(1); }}
              className={`rounded-md px-3 py-1.5 text-sm font-medium ${subTab === id ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:bg-accent"}`}
            >
              {label}
            </button>
          ))}
        </div>
        <span className="rounded-md border border-border bg-surface px-3 py-1 text-xs font-semibold text-foreground">
          Saldo SMS: {smsUnits} unidades
        </span>
      </div>

      <PurchaseResultAlert purchase={purchase} onDismiss={() => setPurchase(null)} />

      {subTab === "send" && (
        <form onSubmit={handleSendSms} className="grid gap-3 rounded-lg border border-border bg-card p-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">Remetente (Sender ID)</label>
              <select value={senderId} onChange={(e) => setSenderId(e.target.value)} className="w-full rounded border border-input bg-background px-2.5 py-1.5 text-sm">
                <option value="">Padrão da conta (AUTH)</option>
                {senders.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.status} · {s.units} un.)</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">Etiqueta / Referência (opcional)</label>
              <input value={campaignName} onChange={(e) => setCampaignName(e.target.value)} placeholder="Ex: Lembrete obra" className="w-full rounded border border-input bg-background px-2.5 py-1.5 text-sm" />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">Destinatários (um por linha ou separados por vírgula)</label>
            <textarea rows={2} value={toRaw} onChange={(e) => setToRaw(e.target.value)} placeholder="+258842828600, +258821234567" className="w-full rounded border border-input bg-background px-2.5 py-1.5 text-sm" />
          </div>
          <div>
            <div className="mb-1 flex justify-between text-xs text-muted-foreground">
              <label className="font-medium">Mensagem (suporta {"{nome}"} e {"{telefone}"})</label>
              <span>{content.length}/1500 · {unitEstimate} unidade(s)/destinatário</span>
            </div>
            <textarea rows={3} maxLength={1500} value={content} onChange={(e) => setContent(e.target.value)} placeholder="Escreva a mensagem SMS..." className="w-full rounded border border-input bg-background px-2.5 py-1.5 text-sm" />
          </div>
          <div>
            <button type="submit" disabled={busy} className="inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50">
              <Send className="h-4 w-4" /> Enviar SMS
            </button>
          </div>
        </form>
      )}

      {subTab === "campaigns" && (
        <div className="space-y-4">
          <form onSubmit={handleCreateCampaign} className="grid gap-3 rounded-lg border border-border bg-surface p-4 sm:grid-cols-2">
            <input value={campaignName} onChange={(e) => setCampaignName(e.target.value)} placeholder="Nome da campanha" className="rounded border border-input bg-background px-2.5 py-1.5 text-sm" />
            <input value={campaignGroup} onChange={(e) => setCampaignGroup(e.target.value)} placeholder="Grupo de contactos (opcional)" className="rounded border border-input bg-background px-2.5 py-1.5 text-sm" />
            <select value={senderId} onChange={(e) => setSenderId(e.target.value)} className="rounded border border-input bg-background px-2.5 py-1.5 text-sm">
              <option value="">Remetente padrão (AUTH)</option>
              {senders.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.units} un.)</option>)}
            </select>
            <input type="datetime-local" value={scheduledAt} onChange={(e) => setScheduledAt(e.target.value)} className="rounded border border-input bg-background px-2.5 py-1.5 text-sm" />
            <textarea rows={2} value={toRaw} onChange={(e) => setToRaw(e.target.value)} placeholder="Destinatários manuais (se não usar grupo)" className="rounded border border-input bg-background px-2.5 py-1.5 text-sm sm:col-span-2" />
            <textarea rows={2} maxLength={1500} value={content} onChange={(e) => setContent(e.target.value)} placeholder="Texto da campanha SMS..." className="rounded border border-input bg-background px-2.5 py-1.5 text-sm sm:col-span-2" />
            <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-2">
              <label className="inline-flex items-center gap-2 text-sm text-foreground">
                <input type="checkbox" checked={campaignDraft} onChange={(e) => setCampaignDraft(e.target.checked)} />
                Guardar como rascunho
              </label>
              <button type="submit" disabled={busy} className="rounded-md bg-primary px-4 py-1.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50">
                Criar campanha
              </button>
            </div>
          </form>

          <SearchFilterBar q={q} onQChange={(v) => { setQ(v); setPage(1); }} onRefresh={() => void listQuery.refetch()} loading={listQuery.isFetching} extraPlaceholder="Pesquisar campanhas..." />
          <div className="overflow-x-auto rounded-lg border border-border bg-card">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-surface text-xs uppercase text-muted-foreground">
                <tr><th className="px-3 py-2.5">Nome</th><th className="px-3 py-2.5">Estado</th><th className="px-3 py-2.5">Progresso</th><th className="px-3 py-2.5">Agendada</th><th className="px-3 py-2.5 text-right">Acções</th></tr>
              </thead>
              <tbody className="divide-y divide-border">
                {((listQuery.data?.data ?? []) as unknown as EasyhostCampaign[]).map((c) => (
                  <tr key={c.id}>
                    <td className="px-3 py-2 font-medium">{c.name}</td>
                    <td className="px-3 py-2"><StatusBadge value={c.status} /></td>
                    <td className="px-3 py-2 text-xs text-muted-foreground">{c.accepted}/{c.total} aceites · {c.queued} fila · {c.failed} falhas</td>
                    <td className="px-3 py-2 text-xs text-muted-foreground">{c.scheduled_at?.slice(0, 16).replace("T", " ") || "—"}</td>
                    <td className="px-3 py-2 text-right">
                      <div className="inline-flex gap-1.5">
                        <button type="button" onClick={() => void handleCampaignOp("launchCampaign", c.id)} className="inline-flex items-center gap-1 rounded border border-border px-2 py-1 text-xs font-medium hover:bg-accent"><Play className="h-3 w-3" /> Lançar</button>
                        <button type="button" onClick={() => void handleCampaignOp("cancelCampaign", c.id)} className="inline-flex items-center gap-1 rounded border border-border px-2 py-1 text-xs font-medium text-destructive hover:bg-destructive/10"><Ban className="h-3 w-3" /> Cancelar</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <PaginationBar page={listQuery.data?.page ?? page} total={listQuery.data?.total ?? 0} perPage={listQuery.data?.per_page ?? 20} onPageChange={setPage} />
        </div>
      )}

      {subTab === "messages" && (
        <div className="space-y-3">
          <SearchFilterBar q={q} onQChange={(v) => { setQ(v); setPage(1); }} onRefresh={() => void listQuery.refetch()} loading={listQuery.isFetching} extraPlaceholder="Pesquisar destinatário ou texto..." />
          <div className="overflow-x-auto rounded-lg border border-border bg-card">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-surface text-xs uppercase text-muted-foreground">
                <tr><th className="px-3 py-2.5">Destinatário</th><th className="px-3 py-2.5">Mensagem</th><th className="px-3 py-2.5">Estado</th><th className="px-3 py-2.5">Un.</th><th className="px-3 py-2.5 text-right">Detalhe</th></tr>
              </thead>
              <tbody className="divide-y divide-border">
                {((listQuery.data?.data ?? []) as unknown as EasyhostMessage[]).map((m) => (
                  <tr key={m.id}>
                    <td className="px-3 py-2 font-mono text-xs">{m.recipient}</td>
                    <td className="max-w-xs truncate px-3 py-2 text-xs">{m.body}</td>
                    <td className="px-3 py-2"><StatusBadge value={m.status} /></td>
                    <td className="px-3 py-2 text-xs">{m.units}</td>
                    <td className="px-3 py-2 text-right">
                      <button type="button" onClick={async () => { const r = await detailFn({ data: { resource: "sms/messages", id: m.id } }); setDetail({ title: `SMS ${m.recipient}`, data: r.data }); }} className="text-xs font-semibold text-primary hover:underline">Ver</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <PaginationBar page={listQuery.data?.page ?? page} total={listQuery.data?.total ?? 0} perPage={listQuery.data?.per_page ?? 20} onPageChange={setPage} />
        </div>
      )}

      {subTab === "senders" && (
        <div className="space-y-4">
          <div className="grid gap-3 md:grid-cols-3">
            <form onSubmit={handleBuyCredits} className="space-y-2 rounded-lg border border-border bg-surface p-3">
              <p className="text-xs font-semibold uppercase text-muted-foreground">Comprar créditos SMS (Zumbo)</p>
              <input type="number" min={1} value={buyUnits} onChange={(e) => setBuyUnits(e.target.value)} className="w-full rounded border border-input bg-background px-2.5 py-1.5 text-sm" placeholder="Unidades" />
              <button type="submit" disabled={busy} className="inline-flex w-full items-center justify-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50"><ShoppingCart className="h-3.5 w-3.5" /> Comprar unidades</button>
            </form>
            <form onSubmit={handleBuySender} className="space-y-2 rounded-lg border border-border bg-surface p-3">
              <p className="text-xs font-semibold uppercase text-muted-foreground">Pedir novo Sender ID</p>
              <input maxLength={11} value={newSenderName} onChange={(e) => setNewSenderName(e.target.value)} className="w-full rounded border border-input bg-background px-2.5 py-1.5 text-sm" placeholder="Ex: WCRENTAL" />
              <button type="submit" disabled={busy} className="inline-flex w-full items-center justify-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50"><ShoppingCart className="h-3.5 w-3.5" /> Comprar Sender ID</button>
            </form>
            <form onSubmit={handleTransfer} className="space-y-2 rounded-lg border border-border bg-surface p-3">
              <p className="text-xs font-semibold uppercase text-muted-foreground">Transferir unidades</p>
              <div className="grid grid-cols-3 gap-1.5">
                <input value={transferFrom} onChange={(e) => setTransferFrom(e.target.value)} placeholder="Origem" className="rounded border border-input bg-background px-2 py-1 text-xs" />
                <input value={transferTo} onChange={(e) => setTransferTo(e.target.value)} placeholder="Destino" className="rounded border border-input bg-background px-2 py-1 text-xs" />
                <input type="number" min={1} value={transferUnits} onChange={(e) => setTransferUnits(e.target.value)} placeholder="Un." className="rounded border border-input bg-background px-2 py-1 text-xs" />
              </div>
              <button type="submit" disabled={busy} className="inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-border bg-card px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-accent disabled:opacity-50"><ArrowLeftRight className="h-3.5 w-3.5" /> Transferir</button>
            </form>
          </div>

          <div className="overflow-x-auto rounded-lg border border-border bg-card">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-surface text-xs uppercase text-muted-foreground">
                <tr><th className="px-3 py-2.5">Sender ID</th><th className="px-3 py-2.5">Estado</th><th className="px-3 py-2.5">Unidades</th><th className="px-3 py-2.5">Padrão</th></tr>
              </thead>
              <tbody className="divide-y divide-border">
                {senders.length === 0 ? (
                  <tr><td colSpan={4} className="px-3 py-6 text-center text-muted-foreground">Sem remetentes registados.</td></tr>
                ) : senders.map((s) => (
                  <tr key={s.id}>
                    <td className="px-3 py-2 font-mono font-semibold">{s.name}</td>
                    <td className="px-3 py-2"><StatusBadge value={s.status} /></td>
                    <td className="px-3 py-2">{s.units}</td>
                    <td className="px-3 py-2 text-xs text-muted-foreground">{s.is_default ? "Sim" : "Não"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <DetailModal title={detail?.title ?? ""} data={detail?.data ?? null} onClose={() => setDetail(null)} />
    </div>
  );
}