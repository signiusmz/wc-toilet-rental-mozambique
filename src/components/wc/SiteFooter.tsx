import { Link } from "@tanstack/react-router";
import { MessageCircle } from "lucide-react";
import logo from "@/assets/wc-toilet-rental-logo.png.asset.json";
import type { Lang } from "@/data/catalog";
import { COPY, WHATSAPP_NUMBER } from "@/data/content";

export type LangSwitchTarget =
  | { kind: "home" }
  | { kind: "category"; slugs: Record<Lang, string> }
  | { kind: "product"; slugs: Record<Lang, string> };

interface SiteFooterProps {
  lang: Lang;
  langTarget?: LangSwitchTarget;
}

export function SiteFooter({ lang, langTarget = { kind: "home" } }: SiteFooterProps) {
  const contact = COPY[lang].contact;

  const ptClass = `font-semibold ${
    lang === "pt"
      ? "text-highlight underline"
      : "text-navy-foreground/75 hover:text-navy-foreground"
  }`;
  const enClass = `font-semibold ${
    lang === "en"
      ? "text-highlight underline"
      : "text-navy-foreground/75 hover:text-navy-foreground"
  }`;

  return (
    <>
      <footer className="bg-navy pt-10 pb-20 text-navy-foreground sm:py-10">
        <div className="wc-container flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center sm:pr-48">
          <div>
            <Link to={lang === "pt" ? "/" : "/en"} className="inline-block">
              <img
                src={logo.url}
                alt="WC Toilet Rental Mozambique"
                width={1455}
                height={747}
                className="h-24 w-auto rounded-md bg-card px-3 py-2 sm:h-28"
              />
            </Link>
            <p className="mt-2.5 text-xs text-navy-foreground/75">{contact.footerCopy}</p>
          </div>
          <div className="flex items-center gap-3 text-xs">
            {langTarget.kind === "category" ? (
              <>
                <Link to="/categorias/$slug" params={{ slug: langTarget.slugs.pt }} hrefLang="pt-MZ" aria-current={lang === "pt" ? "page" : undefined} className={ptClass}>
                  Português
                </Link>
                <span className="text-navy-foreground/40">|</span>
                <Link to="/en/categories/$slug" params={{ slug: langTarget.slugs.en }} hrefLang="en-ZA" aria-current={lang === "en" ? "page" : undefined} className={enClass}>
                  English
                </Link>
              </>
            ) : langTarget.kind === "product" ? (
              <>
                <Link to="/produtos/$slug" params={{ slug: langTarget.slugs.pt }} hrefLang="pt-MZ" aria-current={lang === "pt" ? "page" : undefined} className={ptClass}>
                  Português
                </Link>
                <span className="text-navy-foreground/40">|</span>
                <Link to="/en/products/$slug" params={{ slug: langTarget.slugs.en }} hrefLang="en-ZA" aria-current={lang === "en" ? "page" : undefined} className={enClass}>
                  English
                </Link>
              </>
            ) : (
              <>
                <Link to="/" hrefLang="pt-MZ" aria-current={lang === "pt" ? "page" : undefined} className={ptClass}>
                  Português
                </Link>
                <span className="text-navy-foreground/40">|</span>
                <Link to="/en" hrefLang="en-ZA" aria-current={lang === "en" ? "page" : undefined} className={enClass}>
                  English
                </Link>
              </>
            )}
            <span className="text-navy-foreground/40">|</span>
            <Link
              to="/easyhost"
              className="font-medium text-navy-foreground/70 hover:text-navy-foreground"
            >
              Easyhost
            </Link>
          </div>
        </div>
      </footer>

      <a
        href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
          lang === "pt"
            ? "Olá WC Toilet Rental Mozambique, gostaria de pedir informações sobre aluguer de sanitários."
            : "Hello WC Toilet Rental Mozambique, I would like information on portable toilet rental.",
        )}`}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed right-5 bottom-5 z-40 inline-flex items-center gap-2 rounded-full bg-whatsapp px-4 py-3 text-sm font-semibold text-whatsapp-foreground shadow-lg transition-transform hover:scale-105"
        aria-label={contact.whatsappFloat}
      >
        <MessageCircle className="h-5 w-5" />
        <span className="hidden sm:inline">{contact.whatsappFloat}</span>
      </a>
    </>
  );
}