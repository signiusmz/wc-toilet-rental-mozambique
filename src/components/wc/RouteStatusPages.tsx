import { useEffect } from "react";
import { Link, useRouter, useRouterState, type ErrorComponentProps } from "@tanstack/react-router";
import { ArrowRight, Home, RefreshCw } from "lucide-react";
import { Header } from "@/components/wc/Header";
import { SiteFooter } from "@/components/wc/SiteFooter";
import { CATEGORIES, type Lang } from "@/data/catalog";
import { reportLovableError } from "@/lib/lovable-error-reporting";

function useDetectedLang(forcedLang?: Lang): Lang {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  if (forcedLang) return forcedLang;
  return pathname === "/en" || pathname.startsWith("/en/") ? "en" : "pt";
}

export function NotFoundPage({ lang: forcedLang }: { lang?: Lang } = {}) {
  const lang = useDetectedLang(forcedLang);
  const isPt = lang === "pt";

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Header lang={lang} isSubpage />
      <main className="wc-container flex flex-1 flex-col items-center justify-center py-16 text-center sm:py-24">
        <p className="text-sm font-semibold tracking-wider text-primary uppercase">
          {isPt ? "Erro 404" : "Error 404"}
        </p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight text-navy sm:text-5xl">
          {isPt ? "Página não encontrada" : "Page not found"}
        </h1>
        <p className="mt-4 max-w-xl text-base text-muted-foreground">
          {isPt
            ? "O endereço que procura não existe ou foi alterado. Volte à página inicial ou escolha uma das nossas categorias de aluguer sanitário."
            : "The page you are looking for does not exist or has been moved. Return to the homepage or browse our portable sanitation hire categories."}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            to={isPt ? "/" : "/en"}
            className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <Home className="h-4 w-4" />
            {isPt ? "Voltar ao Início" : "Back to Home"}
          </Link>
          <Link
            to={isPt ? "/en" : "/"}
            className="inline-flex items-center gap-2 rounded-md border border-border bg-card px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
          >
            {isPt ? "Ver versão em Inglês" : "View Portuguese version"}
          </Link>
        </div>

        <section className="mt-14 w-full max-w-3xl text-left" aria-label={isPt ? "Categorias principais" : "Main categories"}>
          <h2 className="text-center text-sm font-semibold tracking-wide text-muted-foreground uppercase">
            {isPt ? "Explore o nosso catálogo" : "Browse our catalog"}
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {CATEGORIES.map((category) =>
              isPt ? (
                <Link
                  key={category.id}
                  to="/categorias/$slug"
                  params={{ slug: category.slug.pt }}
                  className="flex items-center justify-between rounded-lg border border-border bg-card px-4 py-3.5 text-sm font-semibold text-navy transition-colors hover:border-primary/40 hover:text-primary"
                >
                  <span>{category.title.pt}</span>
                  <ArrowRight className="h-4 w-4 shrink-0" />
                </Link>
              ) : (
                <Link
                  key={category.id}
                  to="/en/categories/$slug"
                  params={{ slug: category.slug.en }}
                  className="flex items-center justify-between rounded-lg border border-border bg-card px-4 py-3.5 text-sm font-semibold text-navy transition-colors hover:border-primary/40 hover:text-primary"
                >
                  <span>{category.title.en}</span>
                  <ArrowRight className="h-4 w-4 shrink-0" />
                </Link>
              ),
            )}
          </div>
        </section>
      </main>
      <SiteFooter lang={lang} />
    </div>
  );
}

export function RouteErrorPage({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  const lang = useDetectedLang();
  const isPt = lang === "pt";

  useEffect(() => {
    console.error(error);
    reportLovableError(error, { boundary: "tanstack_route_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Header lang={lang} isSubpage />
      <main className="wc-container flex flex-1 flex-col items-center justify-center py-16 text-center">
        <h1 className="text-2xl font-bold tracking-tight text-navy">
          {isPt ? "Não foi possível carregar esta página" : "This page didn't load"}
        </h1>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          {isPt
            ? "Ocorreu um erro inesperado. Tente novamente ou volte à página inicial."
            : "Something went wrong on our end. You can try again or return to the homepage."}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              void router.invalidate();
              reset();
            }}
            className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <RefreshCw className="h-4 w-4" />
            {isPt ? "Tentar novamente" : "Try again"}
          </button>
          <Link
            to={isPt ? "/" : "/en"}
            className="inline-flex items-center gap-2 rounded-md border border-border bg-card px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
          >
            <Home className="h-4 w-4" />
            {isPt ? "Voltar ao Início" : "Go home"}
          </Link>
        </div>
      </main>
      <SiteFooter lang={lang} />
    </div>
  );
}