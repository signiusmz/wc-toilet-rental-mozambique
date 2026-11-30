import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  CheckCircle2,
  FileText,
  Globe,
  LogOut,
  MessageCircle,
  MessageSquare,
  RefreshCw,
  ShieldAlert,
  Users,
  Webhook,
} from "lucide-react";
import { toast } from "sonner";
import logo from "@/assets/wc-toilet-rental-logo.png.asset.json";
import { supabase } from "@/integrations/supabase/client";
import {
  getEasyhostAccessStatus,
  verifyEasyhostConnection,
} from "@/lib/easyhost.functions";
import { ServicesDomainsPanel } from "@/components/easyhost/ServicesDomainsPanel";
import { InvoicesTicketsPanel } from "@/components/easyhost/InvoicesTicketsPanel";
import { SmsPanel } from "@/components/easyhost/SmsPanel";
import { WhatsAppPanel } from "@/components/easyhost/WhatsAppPanel";
import { ContactsPanel } from "@/components/easyhost/ContactsPanel";
import { WebhooksPanel } from "@/components/easyhost/WebhooksPanel";

export const Route = createFileRoute("/_authenticated/easyhost")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Gestão Easyhost API | WC Toilet Rental Mozambique" },
      { name: "description", content: "Painel privado para gerir serviços, domínios, DNS, faturas, tickets, SMS, WhatsApp, contactos e webhooks da Easyhost API." },
      { property: "og:title", content: "Gestão Easyhost API | WC Toilet Rental Mozambique" },
      { property: "og:description", content: "Painel privado para gerir serviços, domínios, DNS, faturas, tickets, SMS, WhatsApp, contactos e webhooks da Easyhost API." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: EasyhostDashboardPage,
});

const TABS = [
  { id: "services", label: "Serviços & DNS", icon: Globe },
  { id: "billing", label: "Faturas & Suporte", icon: FileText },
  { id: "sms", label: "SMS", icon: MessageSquare },
  { id: "whatsapp", label: "WhatsApp", icon: MessageCircle },
  { id: "contacts", label: "Contactos", icon: Users },
  { id: "webhooks", label: "Webhooks", icon: Webhook },
] as const;

type TabId = (typeof TABS)[number]["id"];

function EasyhostDashboardPage() {
  const [tab, setTab] = useState<TabId>("services");
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const accessFn = useServerFn(getEasyhostAccessStatus);
  const verifyFn = useServerFn(verifyEasyhostConnection);

  const accessQuery = useQuery({
    queryKey: ["easyhost", "access"],
    queryFn: () => accessFn(),
  });

  const isAdmin = accessQuery.data?.isAdmin === true;

  const statusQuery = useQuery({
    queryKey: ["easyhost", "connection"],
    queryFn: () => verifyFn(),
    enabled: isAdmin,
  });

  async function handleSignOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  }

  async function handleRevalidate() {
    const result = await statusQuery.refetch();
    if (result.error) {
      toast.error(result.error instanceof Error ? result.error.message : "Falha na validação.");
    } else if (result.data) {
      toast.success(`Ligação Easyhost validada (${result.data.gatewayOutcome}).`);
    }
  }

  return (
    <div className="min-h-screen bg-surface text-foreground">
      <header className="border-b border-border bg-card">
        <div className="wc-container flex flex-wrap items-center justify-between gap-4 py-3">
          <div className="flex items-center gap-3">
            <Link to="/" className="inline-block">
              <img src={logo.url} alt="WC Toilet Rental Mozambique" className="h-10 w-auto" />
            </Link>
            <div className="border-l border-border pl-3">
              <h1 className="text-base font-bold text-foreground">Gestão Easyhost API</h1>
              <p className="text-xs text-muted-foreground">v1.3 · Serviços, DNS, SMS, WhatsApp, Contactos e Webhooks</p>
            </div>
          </div>
          <div className="flex items-center gap-3 text-xs">
            {accessQuery.data?.email && (
              <span className="hidden text-muted-foreground sm:inline">{accessQuery.data.email}</span>
            )}
            <Link to="/" className="rounded border border-border bg-background px-2.5 py-1.5 font-medium hover:bg-accent">
              Site público
            </Link>
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="inline-flex items-center gap-1 rounded border border-border bg-background px-2.5 py-1.5 font-medium text-foreground hover:bg-accent"
            >
              <LogOut className="h-3.5 w-3.5" /> Sair
            </button>
          </div>
        </div>
      </header>

      <main className="wc-container py-6">
        {accessQuery.isLoading ? (
          <div className="rounded-lg border border-border bg-card p-6 text-sm text-muted-foreground">
            A verificar sessão e permissões...
          </div>
        ) : !isAdmin ? (
          <div className="mx-auto max-w-lg rounded-lg border border-destructive/30 bg-card p-6 text-center">
            <ShieldAlert className="mx-auto h-8 w-8 text-destructive" />
            <h2 className="mt-3 text-lg font-semibold text-foreground">Acesso restrito a administradores</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              A conta <strong>{accessQuery.data?.email || accessQuery.data?.userId}</strong> não tem permissão de administrador para operar a Easyhost API.
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              Inicie sessão com o email de administrador autorizado (<code>kelver.inacio@easyhost.co.mz</code>) após confirmar o email.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            <section className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-border bg-card p-4">
              <div className="flex flex-wrap items-center gap-4 text-sm">
                <div className="inline-flex items-center gap-2 font-semibold text-foreground">
                  <CheckCircle2 className={`h-5 w-5 ${statusQuery.isError ? "text-destructive" : "text-whatsapp"}`} />
                  {statusQuery.isLoading
                    ? "A validar ligação Easyhost..."
                    : statusQuery.isError
                      ? "Erro ao validar ligação Easyhost"
                      : "Ligação Easyhost validada"}
                </div>
                {statusQuery.data && (
                  <>
                    <span className="text-xs text-muted-foreground">
                      Conta: <code className="text-foreground">{statusQuery.data.accountId}</code>
                    </span>
                    <span className="text-xs text-muted-foreground">
                      Saldo SMS: <strong className="text-foreground">{statusQuery.data.smsUnits} un.</strong>
                    </span>
                    {statusQuery.data.latencyMs !== null && (
                      <span className="text-xs text-muted-foreground">
                        Latência: {statusQuery.data.latencyMs} ms
                      </span>
                    )}
                  </>
                )}
                {statusQuery.error && (
                  <span className="text-xs text-destructive">
                    {statusQuery.error instanceof Error ? statusQuery.error.message : "Erro na validação."}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => void handleRevalidate()}
                disabled={statusQuery.isFetching}
                className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${statusQuery.isFetching ? "animate-spin" : ""}`} />
                Validar ligação
              </button>
            </section>

            <nav aria-label="Recursos Easyhost" className="flex flex-wrap gap-2">
              {TABS.map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    className={`inline-flex items-center gap-1.5 rounded-md border px-3.5 py-2 text-sm font-semibold transition-colors ${
                      active
                        ? "border-navy bg-navy text-navy-foreground"
                        : "border-border bg-card text-foreground hover:bg-accent"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </button>
                );
              })}
            </nav>

            <section className="rounded-lg border border-border bg-card p-4 sm:p-5">
              {tab === "services" && <ServicesDomainsPanel />}
              {tab === "billing" && <InvoicesTicketsPanel />}
              {tab === "sms" && (
                <SmsPanel
                  smsUnits={statusQuery.data?.smsUnits ?? 0}
                  onBalanceChanged={() => void statusQuery.refetch()}
                />
              )}
              {tab === "whatsapp" && <WhatsAppPanel />}
              {tab === "contacts" && <ContactsPanel />}
              {tab === "webhooks" && <WebhooksPanel />}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}