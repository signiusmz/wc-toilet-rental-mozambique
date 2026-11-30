import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Menu, Phone, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { LangSwitchTarget } from "@/components/wc/SiteFooter";
import type { Lang } from "@/data/catalog";
import { COPY } from "@/data/content";
import logo from "@/assets/wc-toilet-rental-logo.png.asset.json";

interface HeaderProps {
  lang: Lang;
  langTarget?: LangSwitchTarget;
  isSubpage?: boolean;
}

export function Header({ lang, langTarget = { kind: "home" }, isSubpage = false }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const t = COPY[lang];
  const sectionPrefix = isSubpage ? (lang === "pt" ? "/" : "/en") : "";
  const contactHref = `${sectionPrefix}#contactos`;

  const navLinks = [
    { href: `${sectionPrefix}#produtos`, label: t.nav.products },
    { href: `${sectionPrefix}#precos`, label: lang === "pt" ? "Preços" : "Prices" },
    { href: `${sectionPrefix}#sectores`, label: t.nav.sectors },
    { href: `${sectionPrefix}#servicos`, label: t.nav.services },
    { href: `${sectionPrefix}#faq`, label: t.nav.faq },
    { href: contactHref, label: t.nav.contact },
  ];

  const ptBtnClass = `px-2 py-1 transition-colors ${
    lang === "pt" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
  }`;
  const enBtnClass = `px-2 py-1 transition-colors ${
    lang === "en" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
  }`;

  return (
    <header className="relative z-40 border-b border-border bg-card">
      <div className="wc-container flex min-h-24 items-center justify-between gap-4 py-2.5 sm:py-3">
        <Link to={lang === "pt" ? "/" : "/en"} className="flex shrink-0 items-center focus-visible:outline-hidden">
          <img
            src={logo.url}
            alt="WC Toilet Rental Mozambique"
            width={1455}
            height={747}
            className="h-16 w-auto sm:h-20 md:h-24"
          />
        </Link>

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
            {langTarget.kind === "category" ? (
              <>
                <Button asChild variant="ghost" size="sm" className={ptBtnClass}>
                  <Link to="/categorias/$slug" params={{ slug: langTarget.slugs.pt }} hrefLang="pt-MZ" aria-current={lang === "pt" ? "page" : undefined}>
                    PT
                  </Link>
                </Button>
                <Button asChild variant="ghost" size="sm" className={enBtnClass}>
                  <Link to="/en/categories/$slug" params={{ slug: langTarget.slugs.en }} hrefLang="en-ZA" aria-current={lang === "en" ? "page" : undefined}>
                    EN
                  </Link>
                </Button>
              </>
            ) : langTarget.kind === "product" ? (
              <>
                <Button asChild variant="ghost" size="sm" className={ptBtnClass}>
                  <Link to="/produtos/$slug" params={{ slug: langTarget.slugs.pt }} hrefLang="pt-MZ" aria-current={lang === "pt" ? "page" : undefined}>
                    PT
                  </Link>
                </Button>
                <Button asChild variant="ghost" size="sm" className={enBtnClass}>
                  <Link to="/en/products/$slug" params={{ slug: langTarget.slugs.en }} hrefLang="en-ZA" aria-current={lang === "en" ? "page" : undefined}>
                    EN
                  </Link>
                </Button>
              </>
            ) : (
              <>
                <Button asChild variant="ghost" size="sm" className={ptBtnClass}>
                  <Link to="/" hrefLang="pt-MZ" aria-current={lang === "pt" ? "page" : undefined}>
                    PT
                  </Link>
                </Button>
                <Button asChild variant="ghost" size="sm" className={enBtnClass}>
                  <Link to="/en" hrefLang="en-ZA" aria-current={lang === "en" ? "page" : undefined}>
                    EN
                  </Link>
                </Button>
              </>
            )}
          </div>

          <Button asChild variant="default" size="default" className="hidden md:inline-flex">
            <a href={contactHref}>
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
              <a href={contactHref} onClick={() => setMenuOpen(false)}>
                {t.nav.cta}
              </a>
            </Button>
          </div>
        </div>
      )}
    </header>
  );
}