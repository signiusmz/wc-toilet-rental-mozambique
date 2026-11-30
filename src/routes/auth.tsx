import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import logo from "@/assets/wc-toilet-rental-logo.png.asset.json";
import { supabase } from "@/integrations/supabase/client";
import { sanitizeRedirectPath } from "@/lib/easyhost-types";

export const Route = createFileRoute("/auth")({
  staticData: { sitemap: false },
  validateSearch: (search: Record<string, unknown>): { redirect?: string } => {
    if (typeof search["redirect"] === "string") {
      return { redirect: sanitizeRedirectPath(search["redirect"], "/easyhost") };
    }
    return {};
  },
  head: () => ({
    meta: [
      { title: "Acesso à Gestão Easyhost | WC Toilet Rental Mozambique" },
      { name: "description", content: "Inicie sessão para aceder à consola privada de gestão da integração Easyhost." },
      { property: "og:title", content: "Acesso à Gestão Easyhost | WC Toilet Rental Mozambique" },
      { property: "og:description", content: "Inicie sessão para aceder à consola privada de gestão da integração Easyhost." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const search = Route.useSearch();
  const redirect = search.redirect ?? "/easyhost";
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim() || password.length < 6) {
      toast.error("Indique um email válido e uma palavra-passe com pelo menos 6 caracteres.");
      return;
    }
    setSubmitting(true);
    try {
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;
        toast.success("Sessão iniciada.");
        await navigate({ to: redirect, replace: true });
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { emailRedirectTo: `${window.location.origin}/auth` },
        });
        if (error) throw error;
        if (data.session) {
          toast.success("Conta criada e sessão iniciada.");
          await navigate({ to: redirect, replace: true });
        } else {
          toast.success("Conta criada. Confirme o seu email antes de iniciar sessão.");
          setMode("login");
        }
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Falha na autenticação.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-surface px-4 py-12">
      <div className="w-full max-w-md rounded-lg border border-border bg-card p-6 shadow-sm">
        <div className="mb-6 text-center">
          <Link to="/" className="inline-block">
            <img src={logo.url} alt="WC Toilet Rental Mozambique" className="mx-auto h-16 w-auto" />
          </Link>
          <h1 className="mt-4 text-xl font-bold text-foreground">Gestão Easyhost</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {mode === "login" ? "Entre com a sua conta de administrador." : "Crie a conta de administrador autorizada."}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="auth-email" className="mb-1 block text-xs font-semibold text-foreground">Email</label>
            <input id="auth-email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nome@empresa.co.mz" className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none" />
          </div>
          <div>
            <label htmlFor="auth-password" className="mb-1 block text-xs font-semibold text-foreground">Palavra-passe</label>
            <input id="auth-password" type="password" required minLength={6} autoComplete={mode === "login" ? "current-password" : "new-password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Mínimo 6 caracteres" className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none" />
          </div>
          <button type="submit" disabled={submitting} className="w-full rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50">
            {submitting ? "A processar..." : mode === "login" ? "Entrar" : "Criar conta"}
          </button>
        </form>

        <div className="mt-5 flex items-center justify-between border-t border-border pt-4 text-xs text-muted-foreground">
          <button type="button" onClick={() => setMode((m) => (m === "login" ? "signup" : "login"))} className="font-semibold text-primary hover:underline">
            {mode === "login" ? "Criar conta" : "Já tenho conta"}
          </button>
          <Link to="/" className="hover:text-foreground">Voltar ao site</Link>
        </div>
      </div>
    </div>
  );
}