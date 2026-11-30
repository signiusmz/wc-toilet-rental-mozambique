import { CATEGORIES, type Lang } from "./catalog";
import {
  MOZAMBIQUE_CITIES,
  OBRAS_EXPRESS_OFFICES,
} from "./content";

export const SITE_ORIGIN = "https://wctoiletrental.com";

export function toAbsoluteUrl(path: string): string {
  return new URL(path, SITE_ORIGIN).href;
}

export interface RouteSeoConfig {
  lang: Lang;
  htmlLang: string;
  path: "/" | "/en";
  title: string;
  description: string;
  ogTitle: string;
  ogDescription: string;
  ogLocale: string;
  ogLocaleAlternate: string;
}

export const SEO_ROUTES: Record<Lang, RouteSeoConfig> = {
  pt: {
    lang: "pt",
    htmlLang: "pt-MZ",
    path: "/",
    title: "WC Toilet Rental | Sanitários Portáteis Moçambique e África do Sul",
    description:
      "Aluguer de sanitários portáteis, WC químicos, unidades SMART e trailers VIP em Moçambique e África do Sul para obras, projectos e eventos. Maputo e Sandton.",
    ogTitle: "WC Toilet Rental | Sanitários Portáteis Moçambique e África do Sul",
    ogDescription:
      "Aluguer de sanitários portáteis, unidades SMART e trailers VIP para obras, projectos e eventos em Moçambique e África do Sul.",
    ogLocale: "pt_MZ",
    ogLocaleAlternate: "en_ZA",
  },
  en: {
    lang: "en",
    htmlLang: "en-ZA",
    path: "/en",
    title: "WC Toilet Rental | Portable Toilet Hire Mozambique & South Africa",
    description:
      "Portable & mobile toilet hire, SMART units and VIP restroom trailers across Mozambique and South Africa for construction, projects & events. Maputo & Sandton.",
    ogTitle: "WC Toilet Rental | Portable & Mobile Toilet Hire Mozambique & South Africa",
    ogDescription:
      "Portable toilet hire, mobile restrooms, SMART units and VIP trailers for construction, projects and corporate events in Mozambique and South Africa.",
    ogLocale: "en_ZA",
    ogLocaleAlternate: "pt_MZ",
  },
};

export function buildJsonLd(lang: Lang) {
  const isPt = lang === "pt";
  const maputo = OBRAS_EXPRESS_OFFICES.find((o) => o.id === "maputo");
  const sandton = OBRAS_EXPRESS_OFFICES.find((o) => o.id === "sandton");

  const areaServed = [
    { "@type": "Country", name: "Mozambique" },
    { "@type": "Country", name: "South Africa" },
    ...MOZAMBIQUE_CITIES.map((city) => ({ "@type": "City", name: city })),
    { "@type": "City", name: "Sandton" },
  ];

  const branches = [
    maputo && {
      "@type": "LocalBusiness",
      "@id": "#office-maputo",
      name: "WC Toilet Rental Mozambique — Obras Express (Maputo)",
      telephone: maputo.phones[1] ?? maputo.phones[0],
      email: maputo.email,
      address: {
        "@type": "PostalAddress",
        streetAddress: maputo.address,
        addressLocality: "Maputo",
        addressCountry: "MZ",
      },
      areaServed,
    },
    sandton && {
      "@type": "LocalBusiness",
      "@id": "#office-sandton",
      name: "WC Toilet Rental — Obras Express (Sandton)",
      telephone: sandton.phones[0],
      email: sandton.email,
      address: {
        "@type": "PostalAddress",
        streetAddress: sandton.address,
        addressLocality: "Sandton",
        postalCode: "2097",
        addressCountry: "ZA",
      },
      areaServed,
    },
  ].filter(Boolean);

  const offers: unknown[] = [];

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": "#organization",
        name: "WC Toilet Rental Mozambique — Obras Express",
        description: SEO_ROUTES[lang].description,
        areaServed,
        contactPoint: OBRAS_EXPRESS_OFFICES.map((office) => ({
          "@type": "ContactPoint",
          contactType: "sales",
          telephone: office.phones[0],
          email: office.email,
          areaServed: office.id === "maputo" ? "MZ" : "ZA",
          availableLanguage: ["Portuguese", "English"],
        })),
      },
      ...branches,
      {
        "@type": "Service",
        "@id": "#sanitation-service",
        name: isPt
          ? "Aluguer de Sanitários Portáteis e Trailers VIP"
          : "Portable & Mobile Toilet Hire",
        serviceType: isPt
          ? "Aluguer de sanitários portáteis, unidades SMART e trailers móveis"
          : "Portable toilet hire, mobile restrooms and VIP trailer rental",
        provider: { "@id": "#organization" },
        areaServed,
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: isPt ? "Catálogo de Aluguer Sanitário" : "Portable Sanitation Hire Catalog",
          itemListElement: [
            ...CATEGORIES.map((cat) => ({
              "@type": "OfferCatalog",
              name: cat.title[lang],
              description: cat.subtitle[lang],
            })),
            ...offers,
          ],
        },
      },
    ],
  };
}

export function buildRouteHead(lang: Lang) {
  const seo = SEO_ROUTES[lang];
  const canonicalUrl = toAbsoluteUrl(seo.path);
  const ptUrl = toAbsoluteUrl("/");
  const enUrl = toAbsoluteUrl("/en");
  return {
    meta: [
      { title: seo.title },
      { name: "description", content: seo.description },
      { property: "og:title", content: seo.ogTitle },
      { property: "og:description", content: seo.ogDescription },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: seo.ogLocale },
      { property: "og:locale:alternate", content: seo.ogLocaleAlternate },
      { property: "og:url", content: canonicalUrl },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: seo.ogTitle },
      { name: "twitter:description", content: seo.ogDescription },
    ],
    links: [
      { rel: "canonical", href: canonicalUrl },
      { rel: "alternate", hrefLang: "pt-MZ", href: ptUrl },
      { rel: "alternate", hrefLang: "pt", href: ptUrl },
      { rel: "alternate", hrefLang: "en-ZA", href: enUrl },
      { rel: "alternate", hrefLang: "en-MZ", href: enUrl },
      { rel: "alternate", hrefLang: "en", href: enUrl },
      { rel: "alternate", hrefLang: "x-default", href: ptUrl },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify(buildJsonLd(lang)),
      },
    ],
  };
}