import type { ReactNode } from "react";
import { ChevronLeft, ChevronRight, ExternalLink, RefreshCw, Search, X } from "lucide-react";
import type { EasyhostPurchase, JsonObject } from "@/lib/easyhost-types";

export function StatusBadge({ value }: { value: string | null | undefined }) {
  const label = value || "—";
  const lower = label.toLowerCase();
  const isGood = ["ativo", "activo", "active", "paid", "pago", "approved", "aprovado", "connected", "open", "entregue", "accepted", "sent"].some((k) =>
    lower.includes(k),
  );
  const isBad = ["failed", "falhou", "rejected", "rejeitado", "suspended", "suspenso", "cancelled", "cancelado", "disconnected", "close", "unpaid", "vencid"].some(
    (k) => lower.includes(k),
  );
  const cls = isGood
    ? "bg-whatsapp/15 text-foreground border-whatsapp/40"
    : isBad
      ? "bg-destructive/10 text-destructive border-destructive/30"
      : "bg-secondary text-secondary-foreground border-border";
  return (
    <span className={`inline-flex items-center rounded border px-2 py-0.5 text-xs font-medium ${cls}`}>
      {label}
    </span>
  );
}

export function SearchFilterBar({
  q,
  onQChange,
  status,
  onStatusChange,
  extraPlaceholder,
  onRefresh,
  loading,
  children,
}: {
  q: string;
  onQChange: (v: string) => void;
  status?: string;
  onStatusChange?: (v: string) => void;
  extraPlaceholder?: string;
  onRefresh: () => void;
  loading?: boolean;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="relative min-w-[200px] flex-1">
        <Search className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="search"
          value={q}
          onChange={(e) => onQChange(e.target.value)}
          placeholder={extraPlaceholder ?? "Pesquisar..."}
          className="w-full rounded-md border border-input bg-background py-1.5 pr-3 pl-8 text-sm text-foreground focus:border-primary focus:outline-none"
        />
      </div>
      {onStatusChange && (
        <input
          type="text"
          value={status ?? ""}
          onChange={(e) => onStatusChange(e.target.value)}
          placeholder="Estado (ex: ativo)"
          className="w-36 rounded-md border border-input bg-background px-2.5 py-1.5 text-sm text-foreground focus:border-primary focus:outline-none"
        />
      )}
      {children}
      <button
        type="button"
        onClick={onRefresh}
        disabled={loading}
        className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-1.5 text-sm font-medium text-foreground hover:bg-accent disabled:opacity-50"
      >
        <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
        Actualizar
      </button>
    </div>
  );
}

export function PaginationBar({
  page,
  total,
  perPage,
  onPageChange,
}: {
  page: number;
  total: number;
  perPage: number;
  onPageChange: (next: number) => void;
}) {
  const totalPages = Math.max(1, Math.ceil(total / Math.max(1, perPage)));
  return (
    <div className="flex items-center justify-between border-t border-border pt-3 text-xs text-muted-foreground">
      <span>
        Total: <strong className="text-foreground">{total}</strong> · Página {page} de {totalPages}
      </span>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(Math.max(1, page - 1))}
          disabled={page <= 1}
          className="inline-flex items-center gap-1 rounded border border-border bg-card px-2 py-1 text-foreground hover:bg-accent disabled:opacity-40"
        >
          <ChevronLeft className="h-3.5 w-3.5" /> Anterior
        </button>
        <button
          type="button"
          onClick={() => onPageChange(Math.min(totalPages, page + 1))}
          disabled={page >= totalPages}
          className="inline-flex items-center gap-1 rounded border border-border bg-card px-2 py-1 text-foreground hover:bg-accent disabled:opacity-40"
        >
          Seguinte <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

export function DetailModal({
  title,
  data,
  onClose,
}: {
  title: string;
  data: JsonObject | null;
  onClose: () => void;
}) {
  if (!data) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/60 p-4">
      <div className="max-h-[85vh] w-full max-w-2xl overflow-hidden rounded-lg border border-border bg-card shadow-xl">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <h3 className="text-base font-semibold text-foreground">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="rounded p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="max-h-[70vh] overflow-y-auto p-4">
          <pre className="overflow-x-auto rounded-md bg-surface p-3 text-xs leading-relaxed text-foreground">
            {JSON.stringify(data, null, 2)}
          </pre>
        </div>
      </div>
    </div>
  );
}

export function PurchaseResultAlert({
  purchase,
  onDismiss,
}: {
  purchase: EasyhostPurchase | null;
  onDismiss: () => void;
}) {
  if (!purchase) return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-primary/30 bg-secondary px-4 py-3 text-sm">
      <div>
        <p className="font-semibold text-foreground">
          Fatura gerada: {purchase.number || purchase.id} · {purchase.amount} MT ({purchase.status})
        </p>
        <p className="text-xs text-muted-foreground">
          Os créditos ou instâncias ficam activos após confirmação fiscal do pagamento Zumbo.
        </p>
      </div>
      <div className="flex items-center gap-2">
        {purchase.pay_url && (
          <a
            href={purchase.pay_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
          >
            Pagar no Zumbo <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
        <button type="button" onClick={onDismiss} className="text-xs text-muted-foreground hover:text-foreground">
          Fechar
        </button>
      </div>
    </div>
  );
}