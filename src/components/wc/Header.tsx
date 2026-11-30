import { useState } from "react";
import { Menu, Phone, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Lang } from "@/data/catalog";
import { COPY } from "@/data/content";

interface HeaderProps {
  lang: Lang;
  onLangChange: (lang: Lang) => void;
}

export function Header({ lang, onLangChange }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const t = COPY[lang];

  const navLinks = [
    { href: "#produtos", label: t.nav.products },
    { href: "#sectores", label: t.nav.sectors },
    { href: "#servicos", label: t.nav.services },
    { href: "#faq", label: t.nav.faq },
    { href: "#contactos", label: t.nav.contact },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur-md">
      <div className="wc-container flex h-20 items-center justify-between gap-4">
        <a href="#topo" className="flex items-center gap-3 focus-visible:outline-none">
          <span
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm"
            aria-hidden="true"
          >
            <svg viewBox="0 0 36 36" className="h-7 w-7 fill-none">
              <rect x="6" y="4" width="24" height="28" rx="4" stroke="currentColor" strokeWidth="2.6" />
              <path d="M12 10h12v16H12z" className="fill-highlight/90" />
              <circle cx="21" cy="18" r="1.5" className="fill-navy" />
            </svg>
          </span>
          <span className="leading-tight">
            <span className="block font-display text-base font-bold tracking-tight text-navy sm:text-lg">
              WC Toilet Rental
            </span>
            <span className="block text-xs font-medium text-primary">
              Mozambique · {t.brandSub}
            </span>
          </span>
        </a>

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Navegação principal">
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
            className="inline-flex items-center rounded-full border border-border bg-surface p-0.5 text-xs font-semibold"
            role="group"
            aria-label="Idioma / Language"
          >
            <button
              type="button"
              onClick={() => onLangChange("pt")}
              aria-pressed={lang === "pt"}
              className={`rounded-full px-2.5 py-1 transition-colors ${
                lang === "pt"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              PT
            </button>
            <button
              type="button"
              onClick={() => onLangChange("en")}
              aria-pressed={lang === "en"}
              className={`rounded-full px-2.5 py-1 transition-colors ${
                lang === "en"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              EN
            </button>
          </div>

          <Button asChild variant="highlight" size="default" className="hidden sm:inline-flex">
            <a href="#contactos">
              <Phone className="h-4 w-4" />
              {t.nav.cta}
            </a>
          </Button>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border text-foreground lg:hidden"
            aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="border-t border-border bg-card px-4 py-4 lg:hidden">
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