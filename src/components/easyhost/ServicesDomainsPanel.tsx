import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { easyhostDetail, easyhostDnsMutation, easyhostList } from "@/lib/easyhost.functions";
import {
  DNS_RECORD_TYPES,
  type DnsRecordType,
  type EasyhostDnsRecord,
  type EasyhostService,
  type JsonObject,
} from "@/lib/easyhost-types";
import { DetailModal, PaginationBar, SearchFilterBar, StatusBadge } from "./EasyhostPrimitives";

export function ServicesDomainsPanel() {
  const [subTab, setSubTab] = useState<"services" | "domains" | "dns">("services");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [detail, setDetail] = useState<{ title: string; data: JsonObject } | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [dnsDomain, setDnsDomain] = useState("");
  const [dnsType, setDnsType] = useState<DnsRecordType>("A");
  const [dnsName, setDnsName] = useState("@");
  const [dnsValue, setDnsValue] = useState("");
  const [dnsTtl, setDnsTtl] = useState("3600");
  const [dnsPriority, setDnsPriority] = useState("");
  const [savingDns, setSavingDns] = useState(false);

  const listFn = useServerFn(easyhostList);
  const detailFn = useServerFn(easyhostDetail);
  const dnsMutateFn = useServerFn(easyhostDnsMutation);
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["easyhost", subTab, q, status, page],
    queryFn: () => listFn({ data: { resource: subTab, q: q || undefined, status: status || undefined, page } }),
  });

  async function openDetail(resource: "services" | "domains", id: string, title: string) {
    try {
      const res = await detailFn({ data: { resource, id } });
      setDetail({ title, data: res.data });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao carregar detalhe.");
    }
  }

  async function handleDnsSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!dnsName.trim() || !dnsValue.trim() || (!editingId && !dnsDomain.trim())) {
      toast.error("Preencha domínio, nome e valor do registo DNS.");
      return;
    }
    const ttlNum = dnsTtl.trim() ? Number(dnsTtl) : undefined;
    const prioNum = dnsPriority.trim() ? Number(dnsPriority) : undefined;
    if (ttlNum !== undefined && (!Number.isInteger(ttlNum) || ttlNum < 60 || ttlNum > 86400)) {
      toast.error("TTL deve estar entre 60 e 86400.");
      return;
    }
    setSavingDns(true);
    try {
      const payload = editingId
        ? { op: "update" as const, id: editingId, name: dnsName.trim(), value: dnsValue.trim(), ...(ttlNum !== undefined ? { ttl: ttlNum } : {}), ...(prioNum !== undefined && Number.isInteger(prioNum) ? { priority: prioNum } : {}) }
        : { op: "create" as const, domain: dnsDomain.trim(), type: dnsType, name: dnsName.trim(), value: dnsValue.trim(), ...(ttlNum !== undefined ? { ttl: ttlNum } : {}), ...(prioNum !== undefined && Number.isInteger(prioNum) ? { priority: prioNum } : {}) };
      const res = await dnsMutateFn({ data: payload });
      const syncNote = res.live ? "Sincronizado no provedor." : res.saved ? "Guardado localmente (pendente sincronização)." : "";
      toast.success(`${editingId ? "Registo DNS actualizado." : "Registo DNS criado."} ${syncNote}`.trim());
      setEditingId(null);
      setDnsName("@");
      setDnsValue("");
      setDnsPriority("");
      await queryClient.invalidateQueries({ queryKey: ["easyhost", "dns"] });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Falha ao guardar registo DNS.");
    } finally {
      setSavingDns(false);
    }
  }

  async function handleDnsDelete(rec: EasyhostDnsRecord) {
    if (!window.confirm(`Eliminar o registo DNS ${rec.type} ${rec.name} (${rec.domain})?`)) return;
    try {
      await dnsMutateFn({ data: { op: "delete", id: rec.id } });
      toast.success("Registo DNS eliminado e sincronizado.");
      await queryClient.invalidateQueries({ queryKey: ["easyhost", "dns"] });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao eliminar registo DNS.");
    }
  }

  const rows = query.data?.data ?? [];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 border-b border-border pb-3">
        {([
          ["services", "Serviços"],
          ["domains", "Domínios"],
          ["dns", "Registos DNS"],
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

      {subTab === "dns" && (
        <form onSubmit={handleDnsSubmit} className="grid gap-3 rounded-lg border border-border bg-surface p-4 sm:grid-cols-6">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-muted-foreground">Domínio</label>
            <input value={dnsDomain} onChange={(e) => setDnsDomain(e.target.value)} disabled={Boolean(editingId)} placeholder="exemplo.co.mz" className="w-full rounded border border-input bg-background px-2.5 py-1.5 text-sm disabled:opacity-60" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">Tipo</label>
            <select value={dnsType} onChange={(e) => setDnsType(e.target.value as DnsRecordType)} disabled={Boolean(editingId)} className="w-full rounded border border-input bg-background px-2.5 py-1.5 text-sm disabled:opacity-60">
              {DNS_RECORD_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">Nome</label>
            <input value={dnsName} onChange={(e) => setDnsName(e.target.value)} placeholder="@ ou www" className="w-full rounded border border-input bg-background px-2.5 py-1.5 text-sm" />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-muted-foreground">Valor</label>
            <input value={dnsValue} onChange={(e) => setDnsValue(e.target.value)} placeholder="IP ou destino" className="w-full rounded border border-input bg-background px-2.5 py-1.5 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">TTL</label>
            <input type="number" value={dnsTtl} onChange={(e) => setDnsTtl(e.target.value)} min={60} max={86400} className="w-full rounded border border-input bg-background px-2.5 py-1.5 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">Prioridade</label>
            <input type="number" value={dnsPriority} onChange={(e) => setDnsPriority(e.target.value)} placeholder="Opcional" className="w-full rounded border border-input bg-background px-2.5 py-1.5 text-sm" />
          </div>
          <div className="flex items-end gap-2 sm:col-span-4">
            <button type="submit" disabled={savingDns} className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3.5 py-1.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50">
              <Plus className="h-4 w-4" /> {editingId ? "Guardar alteração" : "Criar registo DNS"}
            </button>
            {editingId && (
              <button type="button" onClick={() => { setEditingId(null); setDnsName("@"); setDnsValue(""); setDnsPriority(""); }} className="rounded-md border border-border bg-card px-3 py-1.5 text-sm text-foreground hover:bg-accent">
                Cancelar
              </button>
            )}
          </div>
        </form>
      )}

      <SearchFilterBar
        q={q}
        onQChange={(v) => { setQ(v); setPage(1); }}
        status={status}
        onStatusChange={(v) => { setStatus(v); setPage(1); }}
        extraPlaceholder={subTab === "dns" ? "Filtrar por domínio ou valor..." : "Pesquisar domínio ou serviço..."}
        onRefresh={() => void query.refetch()}
        loading={query.isFetching}
      />

      {query.error && (
        <div className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
          {query.error instanceof Error ? query.error.message : "Erro ao carregar dados."}
        </div>
      )}

      <div className="overflow-x-auto rounded-lg border border-border bg-card">
        {subTab === "dns" ? (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-surface text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-3 py-2.5">Domínio</th><th className="px-3 py-2.5">Tipo</th><th className="px-3 py-2.5">Nome</th><th className="px-3 py-2.5">Valor</th><th className="px-3 py-2.5">TTL</th><th className="px-3 py-2.5 text-right">Acções</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.length === 0 ? (
                <tr><td colSpan={6} className="px-3 py-6 text-center text-muted-foreground">Sem registos DNS encontrados.</td></tr>
              ) : (rows as unknown as EasyhostDnsRecord[]).map((rec) => (
                <tr key={rec.id} className="hover:bg-surface/60">
                  <td className="px-3 py-2 font-medium">{rec.domain}</td>
                  <td className="px-3 py-2"><StatusBadge value={rec.type} /></td>
                  <td className="px-3 py-2 font-mono text-xs">{rec.name}</td>
                  <td className="max-w-xs truncate px-3 py-2 font-mono text-xs" title={rec.value}>{rec.value}</td>
                  <td className="px-3 py-2 text-xs text-muted-foreground">{rec.ttl}</td>
                  <td className="px-3 py-2 text-right">
                    <div className="inline-flex gap-1">
                      <button type="button" onClick={() => { setEditingId(rec.id); setDnsDomain(rec.domain); setDnsType((rec.type as DnsRecordType) || "A"); setDnsName(rec.name); setDnsValue(rec.value); setDnsTtl(String(rec.ttl ?? 3600)); setDnsPriority(rec.priority != null ? String(rec.priority) : ""); }} className="rounded border border-border p-1.5 text-foreground hover:bg-accent" aria-label="Editar">
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button type="button" onClick={() => void handleDnsDelete(rec)} className="rounded border border-border p-1.5 text-destructive hover:bg-destructive/10" aria-label="Eliminar">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-surface text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-3 py-2.5">Serviço</th><th className="px-3 py-2.5">Domínio</th><th className="px-3 py-2.5">Estado</th><th className="px-3 py-2.5">Ciclo</th><th className="px-3 py-2.5">Próx. validade</th><th className="px-3 py-2.5 text-right">Detalhe</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.length === 0 ? (
                <tr><td colSpan={6} className="px-3 py-6 text-center text-muted-foreground">Sem registos encontrados.</td></tr>
              ) : (rows as unknown as EasyhostService[]).map((svc) => (
                <tr key={svc.id} className="hover:bg-surface/60">
                  <td className="px-3 py-2 font-medium">{svc.name}</td>
                  <td className="px-3 py-2 text-muted-foreground">{svc.domain || "—"}</td>
                  <td className="px-3 py-2"><StatusBadge value={svc.status} /></td>
                  <td className="px-3 py-2 text-xs text-muted-foreground">{svc.cycle || "—"}</td>
                  <td className="px-3 py-2 text-xs text-muted-foreground">{svc.next_due || "—"}</td>
                  <td className="px-3 py-2 text-right">
                    <button type="button" onClick={() => void openDetail(subTab, svc.id, svc.domain || svc.name)} className="text-xs font-semibold text-primary hover:underline">
                      Ver detalhe
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <PaginationBar page={query.data?.page ?? page} total={query.data?.total ?? 0} perPage={query.data?.per_page ?? 20} onPageChange={setPage} />
      <DetailModal title={detail?.title ?? ""} data={detail?.data ?? null} onClose={() => setDetail(null)} />
    </div>
  );
}