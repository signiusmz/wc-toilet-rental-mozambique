import catPortable from "@/assets/cat-portable.png.asset.json";
import catSmart from "@/assets/cat-smart.png.asset.json";
import catMobile from "@/assets/cat-mobile.png.asset.json";
import catAccessories from "@/assets/cat-accessories.png.asset.json";
import heroMobileUnit from "@/assets/hero-mobile-unit.png.asset.json";
import heroPortablePlastic from "@/assets/hero-portable-plastic.png.asset.json";
import aboutTeam from "@/assets/about-team-technician.webp.asset.json";
import smartFlush from "@/assets/smart-flush.png.asset.json";
import smartFlushInside from "@/assets/smart-flush-inside.png.asset.json";
import smartNonFlush from "@/assets/smart-non-flush.png.asset.json";
import smartNonFlushInside from "@/assets/smart-non-flush-inside.png.asset.json";
import smartVip from "@/assets/smart-vip.png.asset.json";
import smartVipInside from "@/assets/smart-vip-inside.jpg.asset.json";
import urinal3Station from "@/assets/urinal-3station.png.asset.json";
import urinal3Station2 from "@/assets/urinal-3station-2.png.asset.json";
import smartShower from "@/assets/smart-shower.png.asset.json";
import smartShowerInside from "@/assets/smart-shower-inside.png.asset.json";
import smartBod from "@/assets/smart-bod.png.asset.json";
import smartGuardHut from "@/assets/smart-guard-hut.png.asset.json";
import mobileOnTrailer from "@/assets/mobile-on-trailer.png.asset.json";
import mobileDouble from "@/assets/mobile-double.png.asset.json";
import mobileRestroom from "@/assets/mobile-restroom.png.asset.json";
import mobileRestroom2 from "@/assets/mobile-restroom-2.png.asset.json";
import mobileKitchen from "@/assets/mobile-kitchen.png.asset.json";
import wipeDispenser from "@/assets/wipe-dispenser.webp.asset.json";

export type Lang = "pt" | "en";
export type CategoryId = "portable" | "smart" | "mobile" | "accessories";
export type SectorId = "obras" | "projectos" | "eventos";

export interface ProductItem {
  id: string;
  slug: Record<Lang, string>;
  category: CategoryId;
  sectors: SectorId[];
  image: string;
  altImage?: string;
  name: Record<Lang, string>;
  summary: Record<Lang, string>;
  features: Record<Lang, string[]>;
}

export interface CategoryMeta {
  id: CategoryId;
  slug: Record<Lang, string>;
  image: string;
  title: Record<Lang, string>;
  subtitle: Record<Lang, string>;
  bullets: Record<Lang, string[]>;
}

export const MEDIA = {
  heroMobile: heroMobileUnit.url,
  heroPortable: heroPortablePlastic.url,
  aboutTeam: aboutTeam.url,
};

export const CATEGORIES: CategoryMeta[] = [
  {
    id: "portable",
    slug: { pt: "sanitarios-portateis", en: "portable-toilets" },
    image: catPortable.url,
    title: { pt: "Sanitários Portáteis", en: "Portable Toilets" },
    subtitle: {
      pt: "Cabines duráveis e higiénicas para estaleiros e eventos",
      en: "Durable, hygienic cabins for worksites and events",
    },
    bullets: {
      pt: ["Smart Flush", "Smart Non-Flush", "Smart V.I.P.", "Urinol 3 Posições"],
      en: ["Smart Flush", "Smart Non-Flush", "Smart V.I.P.", "3-Station Urinals"],
    },
  },
  {
    id: "smart",
    slug: { pt: "unidades-smart", en: "smart-units" },
    image: catSmart.url,
    title: { pt: "Unidades SMART", en: "SMART Units" },
    subtitle: {
      pt: "Soluções modulares para acampamentos, obras e segurança",
      en: "Modular solutions for site camps, projects and security",
    },
    bullets: {
      pt: ["Connect-a-Loo", "Connect-a-Shower", "Bum on a Drum", "Guarita SMART"],
      en: ["Connect-a-Loo", "Connect-a-Shower", "Bum on a Drum", "SMART Guard Hut"],
    },
  },
  {
    id: "mobile",
    slug: { pt: "solucoes-moveis", en: "mobile-solutions" },
    image: catMobile.url,
    title: { pt: "Soluções Móveis", en: "Mobile Solutions" },
    subtitle: {
      pt: "Trailers sanitários, cozinhas móveis e reboques à medida",
      en: "Mobile restroom trailers, kitchens and custom trailers",
    },
    bullets: {
      pt: ["Sanitários sobre Reboque", "Trailers Sanitários SMART", "Cozinhas Móveis", "Reboques à Medida"],
      en: ["Plastic Mobile Toilets", "SMART Mobile Restrooms", "SMART Mobile Kitchens", "Custom-Built Trailers"],
    },
  },
  {
    id: "accessories",
    slug: { pt: "acessorios-higiene", en: "sanitation-accessories" },
    image: catAccessories.url,
    title: { pt: "Acessórios e Higiene", en: "Sanitation Accessories" },
    subtitle: {
      pt: "Químicos, dispensadores e consumíveis de higienização",
      en: "Chemicals, dispensers and hygiene consumables",
    },
    bullets: {
      pt: ["Químicos Sanitários", "Dispensadores de Álcool Gel", "Dispensadores de Toalhetes", "Ambientadores"],
      en: ["Sanitation Chemicals", "Hand Sanitizer Dispensers", "Wet Wipe Dispensers", "Air Fresheners & Holders"],
    },
  },
];

export const PRODUCTS: ProductItem[] = [
  {
    id: "smart-flush",
    slug: { pt: "sanitario-portatil-smart-flush", en: "smart-flush-portable-toilet" },
    category: "portable",
    sectors: ["obras", "projectos", "eventos"],
    image: smartFlush.url,
    altImage: smartFlushInside.url,
    name: { pt: "Sanitário Portátil Smart Flush", en: "Smart Flush Portable Toilet" },
    summary: {
      pt: "Sistema de descarga por recirculação para máxima higiene em obras e eventos.",
      en: "Efficient re-circulating flush system for hygienic, easy-to-maintain sanitation.",
    },
    features: {
      pt: [
        "Descarga por recirculação com alavanca lateral",
        "Depósito de 160 litros tratado com químicos sanitários",
        "Estrutura modular robusta de limpeza simplificada",
      ],
      en: [
        "Re-circulating flush system with side lever",
        "160-litre waste drum maintained with sanitation chemicals",
        "Knock-down heavy-duty build with effortless cleaning",
      ],
    },
  },
  {
    id: "smart-non-flush",
    slug: { pt: "sanitario-portatil-smart-non-flush", en: "smart-non-flush-portable-toilet" },
    category: "portable",
    sectors: ["obras", "projectos"],
    image: smartNonFlush.url,
    altImage: smartNonFlushInside.url,
    name: { pt: "Sanitário Portátil Smart Non-Flush", en: "Smart Non-Flush Portable Toilet" },
    summary: {
      pt: "Unidade prática e resistente, concebida para uso intensivo em estaleiros.",
      en: "Practical, rugged unit built for tough conditions and heavy daily site usage.",
    },
    features: {
      pt: [
        "Cabine standard fiável e de baixa manutenção",
        "Depósito de 160 litros para uso prolongado",
        "Polietileno resistente ao sol e manuseamento de obra",
      ],
      en: [
        "Reliable basic toilet unit with minimal upkeep",
        "160-litre waste drum for extended use",
        "Rugged polyethylene body built for tough worksites",
      ],
    },
  },
  {
    id: "smart-vip",
    slug: { pt: "sanitario-portatil-smart-vip", en: "smart-vip-portable-toilet" },
    category: "portable",
    sectors: ["eventos", "projectos"],
    image: smartVip.url,
    altImage: smartVipInside.url,
    name: { pt: "Sanitário Portátil Smart V.I.P.", en: "Smart V.I.P. Portable Toilet" },
    summary: {
      pt: "Conforto superior com lavatório integrado, espelho e iluminação LED para eventos.",
      en: "Designed for comfort with integrated basin, mirror and LED lighting for events.",
    },
    features: {
      pt: [
        "Lavatório integrado com bomba de pedal sem toque",
        "Dispensador de sabão, espelho e iluminação LED",
        "Depósito de 160 litros com descarga higiénica",
      ],
      en: [
        "Integrated hand wash basin with touch-free foot pump",
        "Soap dispenser, mirror and interior LED lighting",
        "160-litre waste drum built for event comfort",
      ],
    },
  },
  {
    id: "urinal-3station",
    slug: { pt: "urinol-portatil-3-posicoes", en: "3-station-portable-urinal" },
    category: "portable",
    sectors: ["eventos", "obras"],
    image: urinal3Station.url,
    altImage: urinal3Station2.url,
    name: { pt: "Urinol Portátil 3 Posições", en: "3-Station Portable Urinal" },
    summary: {
      pt: "Solução de alto débito que reduz filas em festivais, concertos e grandes obras.",
      en: "High-traffic multi-user urinal that cuts queues at festivals and large sites.",
    },
    features: {
      pt: [
        "Capacidade de 270 litros para longa autonomia",
        "3 posições simultâneas com privacidade lateral",
        "Fácil posicionamento em zonas de grande afluência",
      ],
      en: [
        "270-litre tank capacity for extended servicing intervals",
        "Simultaneous 3-user design for busy zones",
        "Fast deployment for concerts, stadiums and worksites",
      ],
    },
  },
  {
    id: "connect-a-loo",
    slug: { pt: "smart-connect-a-loo", en: "smart-connect-a-loo" },
    category: "smart",
    sectors: ["projectos", "obras"],
    image: catPortable.url,
    name: { pt: "SMART Connect-a-Loo", en: "SMART Connect-a-Loo" },
    summary: {
      pt: "Cabine durável com sanita de porcelana e ligação directa à rede de esgotos.",
      en: "Durable cabin with porcelain toilet and direct connection to main sewerage.",
    },
    features: {
      pt: [
        "Instalação semi-permanente para estaleiros de longa duração",
        "Ligação directa à linha de esgoto e água",
        "Opção Connect-a-Basin para lavatório integrado",
      ],
      en: [
        "Built for long-term project installations",
        "Direct sewerage line connection with porcelain fixture",
        "Optional Connect-a-Basin for mains water connection",
      ],
    },
  },
  {
    id: "connect-a-shower",
    slug: { pt: "smart-connect-a-shower", en: "smart-connect-a-shower" },
    category: "smart",
    sectors: ["projectos", "obras", "eventos"],
    image: smartShower.url,
    altImage: smartShowerInside.url,
    name: { pt: "SMART Connect-a-Shower", en: "SMART Connect-a-Shower" },
    summary: {
      pt: "Cabine de duche fechada ligável à rede de água para acampamentos e projectos.",
      en: "Enclosed portable shower unit connectable to mains water for camps and projects.",
    },
    features: {
      pt: [
        "Cabine fechada com cortina, espelho e iluminação LED",
        "Ligação directa à rede de água ou depósito local",
        "Bancada de apoio interior para maior comodidade",
      ],
      en: [
        "Fully enclosed shower cabin with mirror and LED light",
        "Mains water connectable version for flexible setups",
        "Integrated vanity slab for worker or guest convenience",
      ],
    },
  },
  {
    id: "bum-on-a-drum",
    slug: { pt: "smart-bum-on-a-drum", en: "smart-bum-on-a-drum" },
    category: "smart",
    sectors: ["obras", "projectos"],
    image: smartBod.url,
    name: { pt: "SMART Bum on a Drum (B.O.D.)", en: "SMART Bum on a Drum (B.O.D.)" },
    summary: {
      pt: "Solução ultra-compacta e autónoma para espaços reduzidos ou frentes remotas.",
      en: "Compact standalone sanitation unit built for tight or confined spaces.",
    },
    features: {
      pt: [
        "Formato compacto de transporte imediato",
        "Unidade autónoma para locais de difícil acesso",
        "Ideal para equipas móveis de campo e obras rápidas",
      ],
      en: [
        "Space-saving footprint for tight or remote areas",
        "Self-contained solitary sanitation solution",
        "Ideal for mobile field teams and quick works",
      ],
    },
  },
  {
    id: "guard-hut",
    slug: { pt: "guarita-smart", en: "smart-guard-hut" },
    category: "smart",
    sectors: ["obras", "projectos", "eventos"],
    image: smartGuardHut.url,
    name: { pt: "Guarita SMART (Guard Hut)", en: "SMART Guard Hut" },
    summary: {
      pt: "Cabine de segurança fechada com assento, bancada e janelas para controlo de acessos.",
      en: "Secure enclosed security hut with seat, counter and windows for access control.",
    },
    features: {
      pt: [
        "Estrutura fechada com boa visibilidade periférica",
        "Inclui bancada interna, assento e janelas",
        "Perfeita para portarias de estaleiros, condomínios e eventos",
      ],
      en: [
        "Enclosed weatherproof shelter with clear visibility",
        "Complete with internal shelf, seat and windows",
        "Ideal for construction gates, camps and event security",
      ],
    },
  },
  {
    id: "plastic-mobile-toilet",
    slug: { pt: "sanitarios-plasticos-sobre-reboque", en: "plastic-mobile-toilets-on-trailer" },
    category: "mobile",
    sectors: ["obras", "projectos", "eventos"],
    image: mobileOnTrailer.url,
    altImage: mobileDouble.url,
    name: { pt: "Sanitários Plásticos sobre Reboque", en: "Plastic Mobile Toilets on Trailer" },
    summary: {
      pt: "Unidade simples ou dupla montada em atrelado rodoviário pronta a rebocar.",
      en: "Single or double portable toilets mounted on a road-ready trailer.",
    },
    features: {
      pt: [
        "Configuração simples ou dupla com degraus rebatíveis",
        "Disponível em versão Flush, Non-Flush ou V.I.P.",
        "Deslocação rápida entre frentes de obra ou estradas",
      ],
      en: [
        "Single or double cabin configurations with fold-down steps",
        "Available with Flush, Non-Flush or V.I.P. interiors",
        "Ideal for moving roadworks, linear projects and events",
      ],
    },
  },
  {
    id: "smart-mobile-restroom",
    slug: { pt: "trailer-sanitario-smart-vip", en: "smart-mobile-restrooms" },
    category: "mobile",
    sectors: ["eventos", "projectos"],
    image: mobileRestroom.url,
    altImage: mobileRestroom2.url,
    name: { pt: "Trailer Sanitário SMART (Eventos & VIP)", en: "SMART Mobile Restrooms" },
    summary: {
      pt: "Casas de banho móveis espaçosas com cabines separadas para senhoras e homens.",
      en: "Spacious self-contained restroom trailers with separate ladies and gents cabins.",
    },
    features: {
      pt: [
        "Sanitas de descarga, lavatórios com espelho e iluminação",
        "Cabines separadas (Senhoras e Homens) em configuração simples ou dupla",
        "Padrão executivo para casamentos, galas e visitas a obra",
      ],
      en: [
        "Flushing toilets, vanity basins, mirrors and bright interiors",
        "Separate ladies and gents facilities, single or double axle",
        "Executive finish for weddings, galas and corporate events",
      ],
    },
  },
  {
    id: "smart-mobile-kitchen",
    slug: { pt: "cozinha-movel-smart", en: "smart-mobile-kitchens" },
    category: "mobile",
    sectors: ["eventos", "projectos"],
    image: mobileKitchen.url,
    name: { pt: "Cozinha Móvel SMART", en: "SMART Mobile Kitchens" },
    summary: {
      pt: "Unidade móvel equipada para catering em eventos e apoio a campos de trabalho.",
      en: "Equipped mobile kitchen trailer for event catering and remote project camps.",
    },
    features: {
      pt: [
        "Janela de atendimento ampla e estrutura resistente",
        "Layout compacto concebido para operação rápida",
        "Ideal para festivais, eventos corporativos e obras remotas",
      ],
      en: [
        "Wide serving hatch with durable weatherproof build",
        "Compact layout engineered for smooth catering workflow",
        "Ideal for festivals, corporate events and remote camps",
      ],
    },
  },
  {
    id: "custom-trailers",
    slug: { pt: "reboques-sanitarios-a-medida", en: "custom-built-trailers" },
    category: "mobile",
    sectors: ["projectos", "obras", "eventos"],
    image: catMobile.url,
    altImage: heroMobileUnit.url,
    name: { pt: "Reboques Sanitários à Medida", en: "Custom-Built Trailers" },
    summary: {
      pt: "Configurações personalizadas de reboques sanitários e utilitários para o seu projecto.",
      en: "Tailored mobile sanitation and utility trailers configured to your brief.",
    },
    features: {
      pt: [
        "Dimensionamento à medida do efectivo ou do evento",
        "Estrutura reforçada para estradas moçambicanas",
        "Aluguer de curta ou longa duração com manutenção incluída",
      ],
      en: [
        "Tailored layout for your workforce size or guest count",
        "Reinforced chassis built for Mozambican road conditions",
        "Short-term and long-term rental with scheduled servicing",
      ],
    },
  },
  {
    id: "sanitizer-dispensers",
    slug: { pt: "dispensadores-alcool-gel-quimicos", en: "hand-sanitizer-dispensers-chemicals" },
    category: "accessories",
    sectors: ["obras", "projectos", "eventos"],
    image: catAccessories.url,
    name: { pt: "Dispensadores de Álcool Gel e Químicos", en: "Hand Sanitizer Dispensers & Chemicals" },
    summary: {
      pt: "Dispensadores murais duráveis e químicos sanitários biodegradáveis para controlo de odores.",
      en: "Wall-mounted sanitizer dispensers and odour-control sanitation chemicals.",
    },
    features: {
      pt: [
        "Fácil recarga e montagem em qualquer cabine",
        "Químicos desinfectantes seguros e eficazes",
        "Reposição programada incluída nos planos de manutenção",
      ],
      en: [
        "Easy refill and secure mounting in any portable unit",
        "Safe, high-performance odour-control sanitation chemicals",
        "Scheduled replenishment included in rental plans",
      ],
    },
  },
  {
    id: "wipe-dispensers",
    slug: { pt: "dispensadores-toalhetes-ambientadores", en: "wet-wipe-dispensers-air-fresheners" },
    category: "accessories",
    sectors: ["eventos", "projectos", "obras"],
    image: wipeDispenser.url,
    name: { pt: "Dispensadores de Toalhetes e Ambientadores", en: "Wet Wipe Dispensers & Air Fresheners" },
    summary: {
      pt: "Complementos de higiene e frescura contínua para unidades VIP e de alto fluxo.",
      en: "Hygiene wipe dispensers and long-lasting air fresheners for high-traffic and VIP units.",
    },
    features: {
      pt: [
        "Dispensador de toalhetes resistente ao uso intensivo",
        "Suportes e discos ambientadores de longa duração",
        "Mantém as cabines limpas e agradáveis durante todo o evento",
      ],
      en: [
        "Heavy-duty wipe dispenser engineered for high traffic",
        "Easy-install air freshener holders and fragrance discs",
        "Keeps enclosed cabins fresh throughout long events",
      ],
    },
  },
];

export function getCategoryPath(category: CategoryMeta, lang: Lang): string {
  return lang === "pt"
    ? `/categorias/${category.slug.pt}`
    : `/en/categories/${category.slug.en}`;
}

export function getProductPath(product: ProductItem, lang: Lang): string {
  return lang === "pt"
    ? `/produtos/${product.slug.pt}`
    : `/en/products/${product.slug.en}`;
}

export function findCategoryBySlug(lang: Lang, slug: string): CategoryMeta | undefined {
  return CATEGORIES.find((cat) => cat.slug[lang] === slug);
}

export function findProductBySlug(lang: Lang, slug: string): ProductItem | undefined {
  return PRODUCTS.find((item) => item.slug[lang] === slug);
}

export function getCategoryById(id: CategoryId): CategoryMeta | undefined {
  return CATEGORIES.find((cat) => cat.id === id);
}

export function getProductsByCategory(id: CategoryId): ProductItem[] {
  return PRODUCTS.filter((item) => item.category === id);
}