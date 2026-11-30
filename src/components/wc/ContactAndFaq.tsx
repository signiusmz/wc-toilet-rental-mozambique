import { Mail, MapPin, Phone } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { SiteFooter } from "@/components/wc/SiteFooter";
import type { Lang } from "@/data/catalog";
import {
  COPY,
  OBRAS_EXPRESS_OFFICES,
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

      <SiteFooter lang={lang} />
    </>
  );
}