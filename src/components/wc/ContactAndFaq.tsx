import { Link } from "@tanstack/react-router";
import logo from "@/assets/wc-toilet-rental-logo.png.asset.json";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import type { Lang } from "@/data/catalog";
import {
  COPY,
  OBRAS_EXPRESS_OFFICES,
  WHATSAPP_NUMBER,
} from "@/data/content";

interface ContactAndFaqProps {
  lang: Lang;
}

export function ContactAndFaq({ lang }: ContactAndFaqProps) {
  const faq = COPY[lang].faq;
  const contact = COPY[lang].contact;

  return (
    <>
      <section id="faq" className="bg-surface py-16 sm:py-24">
        <div className="wc-container max-w-4xl">
          <div className="text-center">
            <h2 className="font-display text-3xl font-bold tracking-tight text-navy sm:text-4xl">
              {faq.heading}
            </h2>
            <p className="mt-3 text-base text-muted-foreground">{faq.sub}</p>
          </div>

          <Accordion type="single" collapsible className="mt-10 space-y-3">
            {faq.items.map((item, idx) => (
              <AccordionItem
                key={item.q}
                value={`faq-${idx}`}
                className="rounded-md border border-border bg-card px-5"
              >
                <AccordionTrigger className="text-left font-display text-base font-semibold text-navy hover:no-underline">
                  {item.q}
                </AccordionTrigger>
                <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
                  {item.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      <section id="contactos" className="bg-background py-16 sm:py-24">
        <div className="wc-container">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-3xl font-bold tracking-tight text-navy sm:text-4xl">
              {contact.heading}
            </h2>
            <p className="mt-3 text-base text-muted-foreground">{contact.sub}</p>
          </div>

          <div className="mx-auto mt-12 max-w-4xl">
            <h3 className="font-display text-xl font-bold text-navy">
              {contact.officesHeading}
            </h3>

            <div className="mt-5 grid gap-6 md:grid-cols-2">
              {OBRAS_EXPRESS_OFFICES.map((office) => (
                <div
                  key={office.id}
                  className="rounded-md border border-border bg-card p-6 shadow-xs"
                >
                  <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                    {office.role[lang]}
                  </p>
                  <h4 className="mt-1 font-display text-2xl font-bold text-navy">{office.city}</h4>
                  <p className="mt-2 flex items-start gap-2 text-sm text-muted-foreground">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <span>{office.address}</span>
                  </p>
                  <div className="mt-4 space-y-2 border-t border-border pt-4 text-sm font-medium">
                    {office.phones.map((phone) => (
                      <a
                        key={phone}
                        href={`tel:${phone.replace(/\s+/g, "")}`}
                        className="flex items-center gap-2 text-navy hover:text-primary"
                      >
                        <Phone className="h-4 w-4 text-primary" />
                        <span>{phone}</span>
                      </a>
                    ))}
                    <a
                      href={`mailto:${office.email}`}
                      className="flex items-center gap-2 text-navy hover:text-primary"
                    >
                      <Mail className="h-4 w-4 text-primary" />
                      <span>{office.email}</span>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-navy pt-10 pb-20 text-navy-foreground sm:py-10">
        <div className="wc-container flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center sm:pr-48">
          <div>
            <img
              src={logo.url}
              alt="WC Toilet Rental Mozambique"
              width={1455}
              height={747}
              className="h-24 w-auto rounded-md bg-card px-3 py-2 sm:h-28"
            />
            <p className="mt-2.5 text-xs text-navy-foreground/75">{contact.footerCopy}</p>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <Link
              to="/"
              hrefLang="pt-MZ"
              aria-current={lang === "pt" ? "page" : undefined}
              className={`font-semibold ${lang === "pt" ? "text-highlight underline" : "text-navy-foreground/75 hover:text-navy-foreground"}`}
            >
              Português
            </Link>
            <span className="text-navy-foreground/40">|</span>
            <Link
              to="/en"
              hrefLang="en-ZA"
              aria-current={lang === "en" ? "page" : undefined}
              className={`font-semibold ${lang === "en" ? "text-highlight underline" : "text-navy-foreground/75 hover:text-navy-foreground"}`}
            >
              English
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