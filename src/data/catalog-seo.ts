import {
  type CategoryId,
  type CategoryMeta,
  type Lang,
  type ProductItem,
  getCategoryPath,
  getProductPath,
  getProductsByCategory,
} from "./catalog";
import { CORPORATE_EVENT_PRICES, MOZAMBIQUE_CITIES } from "./content";

export type EventPriceTier = "standard" | "super-vip";

export const CATEGORY_SEO_COPY: Record<
  CategoryId,
  {
    seoTitle: Record<Lang, string>;
    seoDescription: Record<Lang, string>;
    intro: Record<Lang, string>;
  }
> = {
  portable: {
    seoTitle: {
      pt: "Aluguer de Sanitários Portáteis em Moçambique e África do Sul | WC Toilet Rental",
      en: "Portable Toilet Hire Mozambique & South Africa | WC Toilet Rental",
    },
    seoDescription: {
      pt: "Aluguer de sanitários portáteis Smart Flush, Non-Flush, V.I.P. e urinóis de 3 posições para obras, projectos e eventos em Maputo, Matola, Moçambique e África do Sul.",
      en: "Hire Smart Flush, Non-Flush, V.I.P. portable toilets and 3-station urinals for construction sites, projects and corporate events across Mozambique and South Africa.",
    },
    intro: {
      pt: "Cabines sanitárias portáteis em polietileno de alta resistência para estaleiros de construção, projectos industriais e eventos corporativos em Moçambique e África do Sul. Para eventos corporativos de 1 dia em Maputo e Matola, o aluguer inicia nos 7.000 MT com transporte incluído; obras e projectos são orçamentados conforme duração e plano de limpeza.",
      en: "Heavy-duty polyethylene portable toilets built for construction sites, industrial projects and corporate events across Mozambique and South Africa. One-day corporate event hire starts at 7,000 MT with transport included to Maputo and Matola; construction and project rentals are quoted to site requirements.",
    },
  },
  smart: {
    seoTitle: {
      pt: "Unidades SMART: Connect-a-Loo, Duches e Guaritas | Moçambique e África do Sul",
      en: "SMART Modular Units: Connect-a-Loo, Showers & Guard Huts | Mozambique & SA",
    },
    seoDescription: {
      pt: "Aluguer de unidades modulares SMART — sanitários ligáveis à rede, cabines de duche, B.O.D. compactos e guaritas de segurança em Moçambique e África do Sul.",
      en: "Modular SMART sanitation and site units — sewerage-connected toilets, portable showers, compact B.O.D. units and security guard huts across Mozambique and South Africa.",
    },
    intro: {
      pt: "A linha modular SMART responde a estaleiros prolongados, acampamentos de obra, portarias e frentes remotas em Moçambique e África do Sul, combinando sanitários ligáveis à rede de esgotos, duches fechados e guaritas de controlo de acessos sob orçamento personalizado.",
      en: "Our SMART modular range supports long-term worksites, project camps, access gates and remote crews across Mozambique and South Africa, offering mains-connected toilets, enclosed shower cabins and security guard huts on tailored rental quotes.",
    },
  },
  mobile: {
    seoTitle: {
      pt: "Trailers Sanitários VIP e Soluções Móveis | Moçambique e África do Sul",
      en: "VIP Mobile Restroom Trailers & Portable Kitchens | Mozambique & South Africa",
    },
    seoDescription: {
      pt: "Aluguer de trailers sanitários Super VIP, sanitários sobre reboque, cozinhas móveis e reboques à medida para eventos e obras em Moçambique e África do Sul.",
      en: "Mobile toilet trailers, double Super VIP restroom trailers, mobile kitchens and custom-built trailers for corporate events and projects in Mozambique and South Africa.",
    },
    intro: {
      pt: "Unidades sanitárias e utilitárias montadas sobre atrelado rodoviário para eventos corporativos, galas, estradas e projectos itinerantes. O trailer dupla Super VIP para eventos corporativos tem tarifa de 45.000 MT; obras, estradas e reboques à medida seguem sob orçamento.",
      en: "Road-ready mobile sanitation and utility trailers for corporate events, galas, roadworks and remote sites. Double Super VIP trailers for corporate events are 45,000 MT; construction, roadworks and custom trailer configurations are quoted on request.",
    },
  },
  accessories: {
    seoTitle: {
      pt: "Químicos Sanitários e Acessórios de Higiene | WC Toilet Rental Moçambique",
      en: "Sanitation Chemicals & Hygiene Dispensers | WC Toilet Rental Mozambique & SA",
    },
    seoDescription: {
      pt: "Químicos sanitários para controlo de odores, dispensadores de álcool gel, toalhetes e ambientadores para sanitários portáteis em Moçambique e África do Sul.",
      en: "Odour-control sanitation chemicals, hand sanitizer dispensers, wet wipe holders and air fresheners to keep portable toilets hygienic in Mozambique and South Africa.",
    },
    intro: {
      pt: "Consumíveis e acessórios concebidos para manter cabines portáteis, unidades SMART e trailers VIP higienizados e sem odores durante todo o contrato de aluguer, com reposição programada pela equipa da Obras Express.",
      en: "Hygiene consumables and durable dispensers engineered to keep portable cabins, SMART units and VIP trailers fresh and compliant throughout your hire period, with scheduled replenishment by Obras Express.",
    },
  },
};

export const PRODUCT_EVENT_PRICE_TIER: Partial<Record<string, EventPriceTier>> = {
  "smart-flush": "standard",
  "smart-vip": "standard",
  "smart-mobile-restroom": "super-vip",
};

export function getProductEventPrice(productId: string) {
  const tier = PRODUCT_EVENT_PRICE_TIER[productId];
  if (!tier) return null;
  return CORPORATE_EVENT_PRICES.find((p) => p.id === tier) ?? null;
}

function buildAlternateLinks(ptPath: string, enPath: string) {
  return [
    { rel: "alternate", hrefLang: "pt-MZ", href: ptPath },
    { rel: "alternate", hrefLang: "pt", href: ptPath },
    { rel: "alternate", hrefLang: "en-ZA", href: enPath },
    { rel: "alternate", hrefLang: "en-MZ", href: enPath },
    { rel: "alternate", hrefLang: "en", href: enPath },
    { rel: "alternate", hrefLang: "x-default", href: ptPath },
  ];
}

export function buildUnavailableHead(lang: Lang) {
  return {
    meta: [
      { title: lang === "pt" ? "Página indisponível | WC Toilet Rental" : "Unavailable | WC Toilet Rental" },
      { name: "robots", content: "noindex" },
    ],
  };
}

export function buildCategoryRouteHead(category: CategoryMeta, lang: Lang) {
  const seo = CATEGORY_SEO_COPY[category.id];
  const ptPath = getCategoryPath(category, "pt");
  const enPath = getCategoryPath(category, "en");
  const currentPath = lang === "pt" ? ptPath : enPath;
  const homePath = lang === "pt" ? "/" : "/en";
  const items = getProductsByCategory(category.id);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: lang === "pt" ? "Início" : "Home", item: homePath },
          { "@type": "ListItem", position: 2, name: category.title[lang], item: currentPath },
        ],
      },
      {
        "@type": "CollectionPage",
        name: category.title[lang],
        description: seo.seoDescription[lang],
        url: currentPath,
        mainEntity: {
          "@type": "ItemList",
          itemListElement: items.map((item, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            name: item.name[lang],
            url: getProductPath(item, lang),
          })),
        },
      },
    ],
  };

  return {
    meta: [
      { title: seo.seoTitle[lang] },
      { name: "description", content: seo.seoDescription[lang] },
      { property: "og:title", content: seo.seoTitle[lang] },
      { property: "og:description", content: seo.seoDescription[lang] },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: lang === "pt" ? "pt_MZ" : "en_ZA" },
      { property: "og:locale:alternate", content: lang === "pt" ? "en_ZA" : "pt_MZ" },
      { property: "og:url", content: currentPath },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: seo.seoTitle[lang] },
      { name: "twitter:description", content: seo.seoDescription[lang] },
    ],
    links: [{ rel: "canonical", href: currentPath }, ...buildAlternateLinks(ptPath, enPath)],
    scripts: [{ type: "application/ld+json", children: JSON.stringify(jsonLd) }],
  };
}

export function buildProductRouteHead(product: ProductItem, category: CategoryMeta, lang: Lang) {
  const ptPath = getProductPath(product, "pt");
  const enPath = getProductPath(product, "en");
  const currentPath = lang === "pt" ? ptPath : enPath;
  const homePath = lang === "pt" ? "/" : "/en";
  const categoryPath = getCategoryPath(category, lang);
  const isPt = lang === "pt";

  const title = isPt
    ? `${product.name.pt} | Aluguer Moçambique e África do Sul — WC Toilet Rental`
    : `${product.name.en} Hire | Mozambique & South Africa — WC Toilet Rental`;
  const description = isPt
    ? `${product.summary.pt} Aluguer para obras, projectos e eventos em Maputo, Matola, Moçambique e África do Sul com apoio da Obras Express.`
    : `${product.summary.en} Available for construction, project and event hire across Maputo, Mozambique and South Africa via Obras Express.`;

  const eventPrice = getProductEventPrice(product.id);
  const productSchema: Record<string, unknown> = {
    "@type": "Product",
    name: product.name[lang],
    description: product.summary[lang],
    category: category.title[lang],
    brand: { "@type": "Brand", name: "WC Toilet Rental Mozambique — Obras Express" },
    areaServed: [
      { "@type": "Country", name: "Mozambique" },
      { "@type": "Country", name: "South Africa" },
      ...MOZAMBIQUE_CITIES.map((city) => ({ "@type": "City", name: city })),
    ],
  };
  if (eventPrice) {
    productSchema["offers"] = {
      "@type": "Offer",
      price: String(eventPrice.amountMT),
      priceCurrency: "MZN",
      availability: "https://schema.org/InStock",
      url: currentPath,
      description:
        eventPrice.id === "standard"
          ? isPt
            ? "Evento corporativo de 1 dia com transporte incluído para Maputo e Matola."
            : "1-day corporate event with transport included to Maputo and Matola."
          : isPt
            ? "Trailer dupla Super VIP para eventos corporativos; transporte e duração sob consulta."
            : "Double Super VIP trailer for corporate events; transport and duration on request.",
    };
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: isPt ? "Início" : "Home", item: homePath },
          { "@type": "ListItem", position: 2, name: category.title[lang], item: categoryPath },
          { "@type": "ListItem", position: 3, name: product.name[lang], item: currentPath },
        ],
      },
      productSchema,
    ],
  };

  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "product" },
      { property: "og:locale", content: isPt ? "pt_MZ" : "en_ZA" },
      { property: "og:locale:alternate", content: isPt ? "en_ZA" : "pt_MZ" },
      { property: "og:url", content: currentPath },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
    ],
    links: [{ rel: "canonical", href: currentPath }, ...buildAlternateLinks(ptPath, enPath)],
    scripts: [{ type: "application/ld+json", children: JSON.stringify(jsonLd) }],
  };
}