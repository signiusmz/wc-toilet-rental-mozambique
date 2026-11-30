import { useEffect, useState } from "react";
import { Mail, MapPin, MessageCircle, Phone, Send } from "lucide-react";
import { toast } from "sonner";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PRODUCTS, type Lang, type SectorId } from "@/data/catalog";
import {
  buildWhatsAppQuoteUrl,
  COPY,
  MOZAMBIQUE_CITIES,
  OBRAS_EXPRESS_OFFICES,
  validateQuoteInput,
  WHATSAPP_NUMBER,
  type QuoteInput,
} from "@/data/content";

interface ContactAndFaqProps {
  lang: Lang;
  onLangChange: (lang: Lang) => void;
  selectedProduct: string;
}

export function ContactAndFaq({ lang, onLangChange, selectedProduct }: ContactAndFaqProps) {
  const faq = COPY[lang].faq;
  const contact = COPY[lang].contact;
  const sectorTags = COPY[lang].catalog.sectorTags;
  const defaultProduct = PRODUCTS[0]?.name[lang] ?? "Smart Flush";

  const [form, setForm] = useState<QuoteInput>({
    name: "",
    phone: "",
    email: "",
    sector: "obras",
    city: "Maputo",
    product: selectedProduct || defaultProduct,
    quantity: "2",
    days: "30",
    notes: "",
  });
  const [errors, setErrors] = useState<Partial<Record<keyof QuoteInput, string>>>({});

  useEffect(() => {
    if (selectedProduct) {
      setForm((prev) => ({ ...prev, product: selectedProduct }));
    }
  }, [selectedProduct]);

  function handleSubmit(channel: "whatsapp" | "email") {
    const check = validateQuoteInput(form, lang);
    setErrors(check.errors);
    if (!check.valid) return;

    if (channel === "whatsapp") {
      const url = buildWhatsAppQuoteUrl(form, lang);
      toast.success(contact.successToast);
      window.open(url, "_blank", "noopener,noreferrer");
      return;
    }

    const subject = encodeURIComponent(
      `WC Toilet Rental Mozambique — ${form.product} (${form.city})`,
    );
    const body = encodeURIComponent(
      `${form.name}\n${form.phone}\n${form.email}\n${form.sector} | ${form.city}\n${form.product} x ${form.quantity} (${form.days}d)\n${form.notes}`,
    );
    window.location.href = `mailto:info@obrasexpress.com?subject=${subject}&body=${body}`;
  }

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
                className="rounded-2xl border border-border bg-card px-5"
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

          <div className="mt-12 grid gap-8 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-5">
              <h3 className="font-display text-xl font-bold text-navy">
                {contact.officesHeading}
              </h3>

              {OBRAS_EXPRESS_OFFICES.map((office) => (
                <div
                  key={office.id}
                  className="rounded-2xl border border-border bg-card p-6 shadow-xs"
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

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSubmit("whatsapp");
              }}
              noValidate
              className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8 lg:col-span-7"
            >
              <h3 className="font-display text-2xl font-bold text-navy">{contact.formTitle}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{contact.formNote}</p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="q-name">{contact.fields.name}</Label>
                  <Input
                    id="q-name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder={contact.fields.namePh}
                    className="mt-1.5"
                  />
                  {errors.name && <p className="mt-1 text-xs text-destructive">{errors.name}</p>}
                </div>

                <div>
                  <Label htmlFor="q-phone">{contact.fields.phone}</Label>
                  <Input
                    id="q-phone"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder={contact.fields.phonePh}
                    className="mt-1.5"
                  />
                  {errors.phone && <p className="mt-1 text-xs text-destructive">{errors.phone}</p>}
                </div>

                <div>
                  <Label htmlFor="q-email">{contact.fields.email}</Label>
                  <Input
                    id="q-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder={contact.fields.emailPh}
                    className="mt-1.5"
                  />
                  {errors.email && <p className="mt-1 text-xs text-destructive">{errors.email}</p>}
                </div>

                <div>
                  <Label htmlFor="q-sector">{contact.fields.sector}</Label>
                  <select
                    id="q-sector"
                    value={form.sector}
                    onChange={(e) => setForm({ ...form, sector: e.target.value as SectorId })}
                    className="mt-1.5 flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                  >
                    <option value="obras">{sectorTags.obras}</option>
                    <option value="projectos">{sectorTags.projectos}</option>
                    <option value="eventos">{sectorTags.eventos}</option>
                  </select>
                </div>

                <div>
                  <Label htmlFor="q-city">{contact.fields.city}</Label>
                  <select
                    id="q-city"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="mt-1.5 flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                  >
                    {MOZAMBIQUE_CITIES.map((city) => (
                      <option key={city} value={city}>
                        {city}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <Label htmlFor="q-product">{contact.fields.product}</Label>
                  <select
                    id="q-product"
                    value={form.product}
                    onChange={(e) => setForm({ ...form, product: e.target.value })}
                    className="mt-1.5 flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                  >
                    {PRODUCTS.map((p) => (
                      <option key={p.id} value={p.name[lang]}>
                        {p.name[lang]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <Label htmlFor="q-qty">{contact.fields.quantity}</Label>
                  <Input
                    id="q-qty"
                    type="number"
                    min={1}
                    max={500}
                    value={form.quantity}
                    onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                    className="mt-1.5"
                  />
                  {errors.quantity && (
                    <p className="mt-1 text-xs text-destructive">{errors.quantity}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="q-days">{contact.fields.days}</Label>
                  <Input
                    id="q-days"
                    type="number"
                    min={1}
                    max={3650}
                    value={form.days}
                    onChange={(e) => setForm({ ...form, days: e.target.value })}
                    className="mt-1.5"
                  />
                  {errors.days && <p className="mt-1 text-xs text-destructive">{errors.days}</p>}
                </div>
              </div>

              <div className="mt-4">
                <Label htmlFor="q-notes">{contact.fields.notes}</Label>
                <Textarea
                  id="q-notes"
                  rows={3}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder={contact.fields.notesPh}
                  className="mt-1.5"
                />
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <Button type="submit" variant="whatsapp" size="lg">
                  <MessageCircle className="h-4 w-4" />
                  {contact.submitWhatsapp}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  className="rounded-full"
                  onClick={() => handleSubmit("email")}
                >
                  <Send className="h-4 w-4" />
                  {contact.submitEmail}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </section>

      <footer className="bg-navy pt-10 pb-20 text-navy-foreground sm:py-10">
        <div className="wc-container flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center sm:pr-48">
          <div>
            <p className="font-display text-lg font-bold">WC Toilet Rental Mozambique</p>
            <p className="mt-1 text-xs text-navy-foreground/75">{contact.footerCopy}</p>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <button
              type="button"
              onClick={() => onLangChange("pt")}
              className={`font-semibold ${lang === "pt" ? "text-highlight underline" : "text-navy-foreground/75 hover:text-navy-foreground"}`}
            >
              Português
            </button>
            <span className="text-navy-foreground/40">|</span>
            <button
              type="button"
              onClick={() => onLangChange("en")}
              className={`font-semibold ${lang === "en" ? "text-highlight underline" : "text-navy-foreground/75 hover:text-navy-foreground"}`}
            >
              English
            </button>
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