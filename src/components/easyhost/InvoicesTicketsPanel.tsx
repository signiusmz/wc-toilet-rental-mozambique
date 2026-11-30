import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { easyhostDetail, easyhostList } from "@/lib/easyhost.functions";
import type { EasyhostInvoice, EasyhostTicket, JsonObject } from "@/lib/easyhost-types";
import { DetailModal, PaginationBar, SearchFilterBar, StatusBadge } from "./EasyhostPrimitives";

export function InvoicesTicketsPanel() {
  const [subTab, setSubTab] = useState<"invoices" | "tickets">("invoices");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [detail, setDetail] = useState<{ title: string; data: JsonObject } | null>(null);

  const listFn = useServerFn(easyhostList);
  const detailFn = useServerFn(easyhostDetail);

  const query = useQuery({
    queryKey: ["easyhost", subTab, q, status, page],
    queryFn: () => listFn({ data: { resource: subTab, q: q || undefined, status: status || undefined, page } }),
  });

  async function openDetail(id: string, title: string) {
    try {
      const res = await detailFn({ data: { resource: subTab, id } });
      setDetail({ title, data: res.data });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao consultar detalhe.");
    }
  }

  const rows = query.data?.data ?? [];

  return (
    <div className="space-y-4">
      <div className="flex gap-2 border-b border-border pb-3">
        <button type="button" onClick={() => { setSubTab("invoices"); setPage(1); }} className={`rounded-md px-3 py-1.5 text-sm font-medium ${subTab === "invoices" ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:bg-accent"}`}>
          Faturas e Pagamentos
        </button>
        <button type="button" onClick={() => { setSubTab("tickets"); setPage(1); }} className={`rounded-md px-3 py-1.5 text-sm font-medium ${subTab === "tickets" ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:bg-accent"}`}>
          Tickets de Suporte
        </button>
      </div>

      <SearchFilterBar
        q={q}
        onQChange={(v) => { setQ(v); setPage(1); }}
        status={status}
        onStatusChange={(v) => { setStatus(v); setPage(1); }}
        extraPlaceholder={subTab === "invoices" ? "Pesquisar número ou descrição..." : "Pesquisar assunto do ticket..."}
        onRefresh={() => void query.refetch()}
        loading={query.isFetching}
      />

      {query.error && (
        <div className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
          {query.error instanceof Error ? query.error.message : "Erro ao carregar dados."}
        </div>
      )}

      <div className="overflow-x-auto rounded-lg border border-border bg-card">
        {subTab === "invoices" ? (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-surface text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-3 py-2.5">Número</th><th className="px-3 py-2.5">Descrição</th><th className="px-3 py-2.5">Total</th><th className="px-3 py-2.5">Estado</th><th className="px-3 py-2.5">Vencimento</th><th className="px-3 py-2.5 text-right">Detalhe</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.length === 0 ? (
                <tr><td colSpan={6} className="px-3 py-6 text-center text-muted-foreground">Sem faturas encontradas.</td></tr>
              ) : (rows as unknown as EasyhostInvoice[]).map((inv) => (
                <tr key={inv.id} className="hover:bg-surface/60">
                  <td className="px-3 py-2 font-mono text-xs font-semibold">{inv.number}</td>
                  <td className="max-w-xs truncate px-3 py-2">{inv.description}</td>
                  <td className="px-3 py-2 font-medium">{inv.amount} MT</td>
                  <td className="px-3 py-2"><StatusBadge value={inv.status} /></td>
                  <td className="px-3 py-2 text-xs text-muted-foreground">{inv.due_date || "—"}</td>
                  <td className="px-3 py-2 text-right">
                    <button type="button" onClick={() => void openDetail(inv.id, `Fatura ${inv.number}`)} className="text-xs font-semibold text-primary hover:underline">
                      Ver linhas
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-surface text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-3 py-2.5">Assunto</th><th className="px-3 py-2.5">Departamento</th><th className="px-3 py-2.5">Prioridade</th><th className="px-3 py-2.5">Estado</th><th className="px-3 py-2.5">Actualizado</th><th className="px-3 py-2.5 text-right">Respostas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.length === 0 ? (
                <tr><td colSpan={6} className="px-3 py-6 text-center text-muted-foreground">Sem tickets encontrados.</td></tr>
              ) : (rows as unknown as EasyhostTicket[]).map((t) => (
                <tr key={t.id} className="hover:bg-surface/60">
                  <td className="px-3 py-2 font-medium">{t.subject}</td>
                  <td className="px-3 py-2 text-xs text-muted-foreground">{t.department}</td>
                  <td className="px-3 py-2 text-xs">{t.priority}</td>
                  <td className="px-3 py-2"><StatusBadge value={t.status} /></td>
                  <td className="px-3 py-2 text-xs text-muted-foreground">{t.updated_at?.slice(0, 16).replace("T", " ") || "—"}</td>
                  <td className="px-3 py-2 text-right">
                    <button type="button" onClick={() => void openDetail(t.id, t.subject)} className="text-xs font-semibold text-primary hover:underline">
                      Ver ticket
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