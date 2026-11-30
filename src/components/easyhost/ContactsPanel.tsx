import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Pencil, Plus, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { easyhostContactAction, easyhostList } from "@/lib/easyhost.functions";
import { parseBulkContacts, type EasyhostContact } from "@/lib/easyhost-types";
import { PaginationBar, SearchFilterBar, StatusBadge } from "./EasyhostPrimitives";

export function ContactsPanel() {
  const [q, setQ] = useState("");
  const [groupFilter, setGroupFilter] = useState("");
  const [page, setPage] = useState(1);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [group, setGroup] = useState("");
  const [optedOut, setOptedOut] = useState(false);
  const [bulkRaw, setBulkRaw] = useState("");
  const [showImport, setShowImport] = useState(false);
  const [busy, setBusy] = useState(false);

  const listFn = useServerFn(easyhostList);
  const contactActionFn = useServerFn(easyhostContactAction);
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["easyhost", "contacts", q, groupFilter, page],
    queryFn: () => listFn({ data: { resource: "contacts", q: q || undefined, group: groupFilter || undefined, page } }),
  });

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      toast.error("Indique o nome e o telefone do contacto.");
      return;
    }
    setBusy(true);
    try {
      await contactActionFn({
        data: {
          op: "upsert",
          ...(editingId ? { id: editingId } : {}),
          name: name.trim(),
          phone: phone.trim(),
          group: group.trim(),
          opted_out: optedOut,
        },
      });
      toast.success(editingId ? "Contacto actualizado." : "Contacto guardado.");
      setEditingId(null);
      setName("");
      setPhone("");
      setGroup("");
      setOptedOut(false);
      await queryClient.invalidateQueries({ queryKey: ["easyhost", "contacts"] });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao guardar contacto.");
    } finally {
      setBusy(false);
    }
  }

  async function handleImport(e: React.FormEvent) {
    e.preventDefault();
    const contacts = parseBulkContacts(bulkRaw);
    if (contacts.length === 0) {
      toast.error("Adicione linhas no formato: Nome, Telefone, Grupo (opcional).");
      return;
    }
    setBusy(true);
    try {
      const res = (await contactActionFn({ data: { op: "import", contacts } })) as { imported?: number };
      toast.success(`${res.imported ?? contacts.length} contacto(s) importado(s).`);
      setBulkRaw("");
      setShowImport(false);
      await queryClient.invalidateQueries({ queryKey: ["easyhost", "contacts"] });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao importar contactos.");
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(c: EasyhostContact) {
    if (!window.confirm(`Eliminar o contacto ${c.name} (${c.phone})?`)) return;
    try {
      await contactActionFn({ data: { op: "delete", id: c.id } });
      toast.success("Contacto eliminado.");
      await queryClient.invalidateQueries({ queryKey: ["easyhost", "contacts"] });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao eliminar contacto.");
    }
  }

  const contacts = (query.data?.data ?? []) as unknown as EasyhostContact[];

  return (
    <div className="space-y-4">
      <form onSubmit={handleSave} className="grid gap-3 rounded-lg border border-border bg-surface p-4 sm:grid-cols-4">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nome" className="rounded border border-input bg-background px-2.5 py-1.5 text-sm" />
        <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Telefone (+258...)" className="rounded border border-input bg-background px-2.5 py-1.5 text-sm" />
        <input value={group} onChange={(e) => setGroup(e.target.value)} placeholder="Grupo (opcional)" className="rounded border border-input bg-background px-2.5 py-1.5 text-sm" />
        <label className="inline-flex items-center gap-2 text-sm text-foreground">
          <input type="checkbox" checked={optedOut} onChange={(e) => setOptedOut(e.target.checked)} />
          Opt-out (bloqueado)
        </label>
        <div className="flex flex-wrap gap-2 sm:col-span-4">
          <button type="submit" disabled={busy} className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3.5 py-1.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50">
            <Plus className="h-4 w-4" /> {editingId ? "Guardar contacto" : "Adicionar contacto"}
          </button>
          {editingId && (
            <button type="button" onClick={() => { setEditingId(null); setName(""); setPhone(""); setGroup(""); setOptedOut(false); }} className="rounded-md border border-border bg-card px-3 py-1.5 text-sm">Cancelar</button>
          )}
          <button type="button" onClick={() => setShowImport((v) => !v)} className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-1.5 text-sm font-medium hover:bg-accent">
            <Upload className="h-4 w-4" /> Importar em lote
          </button>
        </div>
      </form>

      {showImport && (
        <form onSubmit={handleImport} className="space-y-2 rounded-lg border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Uma linha por contacto: <code>Nome, +258840000000, Grupo</code> (até 1000 por lote).</p>
          <textarea rows={4} value={bulkRaw} onChange={(e) => setBulkRaw(e.target.value)} placeholder={"Ana Silva, +258841112222, Eventos\nJoão M., +258823334444, Obras"} className="w-full rounded border border-input bg-background px-2.5 py-1.5 font-mono text-xs" />
          <button type="submit" disabled={busy} className="rounded-md bg-primary px-3.5 py-1.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50">Importar contactos</button>
        </form>
      )}

      <SearchFilterBar q={q} onQChange={(v) => { setQ(v); setPage(1); }} onRefresh={() => void query.refetch()} loading={query.isFetching} extraPlaceholder="Pesquisar nome ou telefone...">
        <input value={groupFilter} onChange={(e) => { setGroupFilter(e.target.value); setPage(1); }} placeholder="Filtrar grupo" className="w-36 rounded-md border border-input bg-background px-2.5 py-1.5 text-sm" />
      </SearchFilterBar>

      <div className="overflow-x-auto rounded-lg border border-border bg-card">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-surface text-xs uppercase text-muted-foreground">
            <tr><th className="px-3 py-2.5">Nome</th><th className="px-3 py-2.5">Telefone</th><th className="px-3 py-2.5">Grupo</th><th className="px-3 py-2.5">Estado</th><th className="px-3 py-2.5 text-right">Acções</th></tr>
          </thead>
          <tbody className="divide-y divide-border">
            {contacts.length === 0 ? (
              <tr><td colSpan={5} className="px-3 py-6 text-center text-muted-foreground">Sem contactos encontrados.</td></tr>
            ) : contacts.map((c) => (
              <tr key={c.id}>
                <td className="px-3 py-2 font-medium">{c.name}</td>
                <td className="px-3 py-2 font-mono text-xs">{c.phone}</td>
                <td className="px-3 py-2 text-xs text-muted-foreground">{c.group || "—"}</td>
                <td className="px-3 py-2"><StatusBadge value={c.opted_out ? "Opt-out" : "Ativo"} /></td>
                <td className="px-3 py-2 text-right">
                  <div className="inline-flex gap-1">
                    <button type="button" onClick={() => { setEditingId(c.id); setName(c.name); setPhone(c.phone); setGroup(c.group || ""); setOptedOut(Boolean(c.opted_out)); }} className="rounded border border-border p-1.5 hover:bg-accent" aria-label="Editar"><Pencil className="h-3.5 w-3.5" /></button>
                    <button type="button" onClick={() => void handleDelete(c)} className="rounded border border-border p-1.5 text-destructive hover:bg-destructive/10" aria-label="Eliminar"><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <PaginationBar page={query.data?.page ?? page} total={query.data?.total ?? 0} perPage={query.data?.per_page ?? 20} onPageChange={setPage} />
    </div>
  );
}