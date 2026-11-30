import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Menu, Phone, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Lang } from "@/data/catalog";
import { COPY } from "@/data/content";

interface HeaderProps {
  lang: Lang;
}

export function Header({ lang }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const t = COPY[lang];

  const navLinks = [
    { href: "#produtos", label: t.nav.products },
    { href: "#precos", label: lang === "pt" ? "Preços" : "Prices" },
    { href: "#sectores", label: t.nav.sectors },
    { href: "#servicos", label: t.nav.services },
    { href: "#faq", label: t.nav.faq },
    { href: "#contactos", label: t.nav.contact },
  ];

  return (
    <header className="relative z-40 border-b border-border bg-card">
      <div className="wc-container flex h-20 items-center justify-between gap-4">
        <a href="#topo" className="flex items-center gap-3 focus-visible:outline-none">
          <span
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sm bg-primary text-primary-foreground"
            aria-hidden="true"
          >
            <svg viewBox="0 0 36 36" className="h-7 w-7 fill-none">
              <rect x="6" y="4" width="24" height="28" rx="4" stroke="currentColor" strokeWidth="2.6" />
              <path d="M12 10h12v16H12z" className="fill-highlight/90" />
              <circle cx="21" cy="18" r="1.5" className="fill-navy" />
            </svg>
          </span>
          <span className="leading-tight">
            <span className="block font-display text-sm font-bold text-navy sm:text-lg">
              WC Toilet Rental
            </span>
            <span className="block text-xs font-medium text-muted-foreground">
              Mozambique
            </span>
          </span>
        </a>

        <nav className="hidden items-center gap-5 xl:flex" aria-label={lang === "pt" ? "Navegação principal" : "Main navigation"}>
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-foreground/80 transition-colors hover:text-primary"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <div
            className="inline-flex shrink-0 items-center rounded-sm border border-border bg-surface p-0.5 text-xs font-semibold"
            role="group"
            aria-label="Idioma / Language"
          >
            <Button
              asChild
              variant="ghost" size="sm"
              className={`px-2 py-1 transition-colors ${
                lang === "pt"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Link to="/" hrefLang="pt-MZ" aria-current={lang === "pt" ? "page" : undefined}>
                PT
              </Link>
            </Button>
            <Button
              asChild
              variant="ghost" size="sm"
              className={`px-2 py-1 transition-colors ${
                lang === "en"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Link to="/en" hrefLang="en-ZA" aria-current={lang === "en" ? "page" : undefined}>
                EN
              </Link>
            </Button>
          </div>

          <Button asChild variant="default" size="default" className="hidden md:inline-flex">
            <a href="#contactos">
              <Phone className="h-4 w-4" />
              {t.nav.cta}
            </a>
          </Button>

          <Button
            variant="outline" size="icon"
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="shrink-0 xl:hidden"
            aria-label={lang === "pt" ? (menuOpen ? "Fechar menu" : "Abrir menu") : (menuOpen ? "Close menu" : "Open menu")}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {menuOpen && (
        <div className="border-t border-border bg-card px-4 py-4 xl:hidden">
          <div className="flex flex-col gap-3">
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-md px-2 py-1.5 text-sm font-medium text-foreground hover:bg-surface"
              >
                {item.label}
              </a>
            ))}
            <Button asChild variant="highlight" className="mt-1 w-full">
              <a href="#contactos" onClick={() => setMenuOpen(false)}>
                {t.nav.cta}
              </a>
            </Button>
          </div>
        </div>
      )}
    </header>
  );
}