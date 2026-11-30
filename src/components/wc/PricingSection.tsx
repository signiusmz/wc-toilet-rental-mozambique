import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Lang } from "@/data/catalog";
import { CORPORATE_EVENT_PRICES, PRICING_COPY } from "@/data/content";

export function PricingSection({ lang }: { lang: Lang }) {
  const t = PRICING_COPY[lang];
  return (
    <section id="precos" className="border-y border-border bg-surface py-14 sm:py-20">
      <div className="wc-container">
        <p className="text-sm font-semibold text-primary">{t.eyebrow}</p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-5">
          <div>
            <h2 className="text-3xl font-semibold text-foreground sm:text-4xl">{t.heading}</h2>
            <p className="mt-3 text-muted-foreground">{t.sub}</p>
          </div>
          <Button asChild variant="outline"><a href="#contactos">{t.cta}<ArrowRight /></a></Button>
        </div>
        <div className="mt-8 overflow-x-auto">
          <table className="w-full table-fixed border-collapse text-left text-xs sm:table-auto sm:text-sm">
            <thead className="border-b-2 border-foreground bg-card">
              <tr>
                <th scope="col" className="w-[30%] px-2 py-4 font-semibold sm:px-4">{t.equipment}</th>
                <th scope="col" className="w-[42%] px-2 py-4 font-semibold sm:px-4">{t.conditions}</th>
                <th scope="col" className="w-[28%] px-2 py-4 text-right font-semibold sm:px-4">{t.price}</th>
              </tr>
            </thead>
            <tbody>
              {CORPORATE_EVENT_PRICES.map((plan) => (
                <tr key={plan.id} className="border-b border-border">
                  <th scope="row" className="px-2 py-6 font-semibold sm:px-4">{plan.id === "standard" ? t.standard : t.vip}</th>
                  <td className="px-2 py-6 text-muted-foreground sm:px-4">{plan.id === "standard" ? t.standardConditions : t.vipConditions}</td>
                  <td className="px-2 py-6 text-right text-base font-semibold tabular-nums sm:px-4 sm:text-xl"><span className="whitespace-nowrap">{String(plan.amountMT).replace(/\B(?=(\d{3})+(?!\d))/g, ".")}</span><span className="block text-xs sm:inline sm:text-base"> MT</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-7 flex flex-col gap-2 sm:flex-row sm:gap-6">
          <h3 className="shrink-0 text-sm font-semibold">{t.construction}</h3>
          <p className="text-sm text-muted-foreground">{t.constructionNote}</p>
        </div>
      </div>
    </section>
  );
}