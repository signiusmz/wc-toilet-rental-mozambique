import type { Lang, SectorId } from "./catalog";

export interface OfficeAddress {
  id: string;
  country: Record<Lang, string>;
  city: string;
  role: Record<Lang, string>;
  address: string;
  phones: string[];
  email: string;
}

export const OBRAS_EXPRESS_OFFICES: OfficeAddress[] = [
  {
    id: "maputo",
    country: { pt: "Moçambique", en: "Mozambique" },
    city: "Maputo",
    role: { pt: "Sede — Moçambique", en: "Headquarters — Mozambique" },
    address: "Avenida de Moçambique n.º 1843, Bairro do Jardim, Prédio da EDM / PAEMO, Maputo",
    phones: ["+258 21 610 130", "+258 84 2828 600"],
    email: "info@obrasexpress.com",
  },
  {
    id: "sandton",
    country: { pt: "África do Sul", en: "South Africa" },
    city: "Sandton",
    role: { pt: "Escritório Regional — África do Sul", en: "Regional Office — South Africa" },
    address: "90 Rivonia Road, 2nd Floor, Webber Wentzel Building, Wakkermans Office Tower, Sandton 2097",
    phones: ["+27 63 595 792"],
    email: "info@oex.co.mz",
  },
];

export const MOZAMBIQUE_CITIES = [
  "Maputo",
  "Matola",
  "Beira",
  "Nampula",
  "Chimoio",
  "Quelimane",
  "Tete",
  "Xai-Xai",
  "Inhambane",
  "Pemba",
  "Lichinga",
] as const;

export const WHATSAPP_NUMBER = "258842828600";

export const CORPORATE_EVENT_PRICES = [
  { id: "standard", amountMT: 7000, durationDays: 1, transportIncluded: true, transportCities: ["Maputo", "Matola"], cabins: 1 },
  { id: "super-vip", amountMT: 45000, durationDays: null, transportIncluded: false, transportCities: [], cabins: 2 },
] as const;

export const CONSTRUCTION_PRICING = "quote-only" as const;

export const PRICING_COPY = {
  pt: {
    eyebrow: "Aluguer para eventos corporativos",
    heading: "Tabela de preços",
    sub: "Sanitários portáteis e trailers para o seu próximo evento.",
    equipment: "Equipamento", conditions: "Condições", price: "Preço",
    standard: "Sanitário portátil", standardConditions: "Evento de 1 dia · transporte incluído para Maputo e Matola",
    vip: "Super VIP / Trailer dupla", vipConditions: "Unidade dupla · condições de transporte e duração sob consulta",
    construction: "Obras e projectos", constructionNote: "Aluguer, limpeza e manutenção sob orçamento, de acordo com a localização e duração.",
    cta: "Pedir orçamento",
  },
  en: {
    eyebrow: "Corporate event rentals",
    heading: "Rental prices",
    sub: "Portable toilets and trailers for your next event.",
    equipment: "Equipment", conditions: "Terms", price: "Price",
    standard: "Portable toilet", standardConditions: "1-day event · transport included to Maputo and Matola",
    vip: "Super VIP / Double trailer", vipConditions: "Double unit · transport and duration on request",
    construction: "Construction & projects", constructionNote: "Rental, cleaning and maintenance quoted according to location and duration.",
    cta: "Request quote",
  },
} as const;

export interface QuoteInput {
  name: string;
  phone: string;
  email: string;
  sector: SectorId;
  city: string;
  product: string;
  quantity: string;
  days: string;
  notes: string;
}

export interface QuoteValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof QuoteInput, string>>;
}

export function validateQuoteInput(input: QuoteInput, lang: Lang): QuoteValidationResult {
  const errors: Partial<Record<keyof QuoteInput, string>> = {};
  const pt = lang === "pt";

  if (!input.name.trim()) {
    errors.name = pt ? "Indique o seu nome ou empresa." : "Please enter your name or company.";
  }
  if (!input.phone.trim() || input.phone.replace(/\D/g, "").length < 7) {
    errors.phone = pt ? "Indique um número de telefone válido." : "Please enter a valid phone number.";
  }
  if (input.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) {
    errors.email = pt ? "Formato de email inválido." : "Invalid email address.";
  }
  const qty = Number(input.quantity);
  if (!input.quantity.trim() || !Number.isInteger(qty) || qty < 1 || qty > 500) {
    errors.quantity = pt
      ? "Indique entre 1 e 500 unidades."
      : "Enter a whole number between 1 and 500 units.";
  }
  const duration = Number(input.days);
  if (!input.days.trim() || !Number.isInteger(duration) || duration < 1 || duration > 3650) {
    errors.days = pt
      ? "Indique uma duração válida (1 a 3650 dias)."
      : "Enter a valid duration (1 to 3650 days).";
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function buildWhatsAppQuoteUrl(input: QuoteInput, lang: Lang): string {
  const lines =
    lang === "pt"
      ? [
          "Olá WC Toilet Rental Mozambique! Gostaria de pedir um orçamento:",
          `• Nome/Empresa: ${input.name.trim()}`,
          `• Telefone: ${input.phone.trim()}`,
          input.email.trim() ? `• Email: ${input.email.trim()}` : null,
          `• Finalidade: ${input.sector.toUpperCase()}`,
          `• Cidade: ${input.city}`,
          `• Equipamento: ${input.product}`,
          `• Quantidade: ${input.quantity} unidade(s)`,
          `• Duração estimada: ${input.days} dia(s)`,
          input.notes.trim() ? `• Notas: ${input.notes.trim()}` : null,
        ]
      : [
          "Hello WC Toilet Rental Mozambique! I would like to request a quote:",
          `• Name/Company: ${input.name.trim()}`,
          `• Phone: ${input.phone.trim()}`,
          input.email.trim() ? `• Email: ${input.email.trim()}` : null,
          `• Sector: ${input.sector.toUpperCase()}`,
          `• City: ${input.city}`,
          `• Equipment: ${input.product}`,
          `• Quantity: ${input.quantity} unit(s)`,
          `• Estimated duration: ${input.days} day(s)`,
          input.notes.trim() ? `• Notes: ${input.notes.trim()}` : null,
        ];

  const message = lines.filter(Boolean).join("\n");
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export const COPY = {
  pt: {
    brandSub: "Obras · Projectos · Eventos",
    nav: {
      products: "Produtos",
      sectors: "Obras & Eventos",
      services: "Serviços",
      faq: "FAQ",
      contact: "Contactos",
      cta: "Pedir Orçamento",
    },
    hero: {
      eyebrow: "WC Toilet Rental Mozambique · Grupo Obras Express",
      title: "WC Toilet Rental Mozambique",
      description:
        "Sanitários portáteis e trailers VIP para obras, projectos e eventos. Equipamento, transporte e assistência adaptados à sua operação.",
      primaryCta: "Ver Catálogo",
      secondaryCta: "Pedir Orçamento",
      slidePortable: "Cabines Portáteis",
      slideMobile: "Trailers Móveis VIP",
      stats: [
        { value: "11", label: "Capitais provinciais cobertas" },
        { value: "24h", label: "Resposta comercial e técnica" },
        { value: "VIP", label: "Trailers para eventos corporativos" },
      ],
    },
    catalog: {
      heading: "Equipamentos para aluguer",
      sub: "Unidades portáteis, modulares SMART, trailers móveis e acessórios de higiene prontos para entrega imediata.",
      allLabel: "Todos os Produtos",
      viewExterior: "Exterior",
      viewInterior: "Interior",
      quoteBtn: "Pedir Orçamento",
      sectorTags: { obras: "Obras", projectos: "Projectos", eventos: "Eventos" },
    },
    sectors: {
      heading: "Obras, projectos e eventos",
      sub: "Do estaleiro de construção civil ao festival com milhares de pessoas, dimensionamos o equipamento ideal para a sua necessidade.",
      items: [
        {
          id: "obras" as SectorId,
          title: "Obras e Estaleiros",
          desc: "Cabines Smart Flush, Non-Flush, guaritas e urinóis resistentes ao uso diário intenso, fáceis de reposicionar conforme o avanço da obra.",
          points: ["Conformidade HSE em obra", "Manutenção e sucção semanais", "Entrega directa no estaleiro"],
        },
        {
          id: "projectos" as SectorId,
          title: "Projectos e Acampamentos",
          desc: "Unidades Connect-a-Loo, Connect-a-Shower, cozinhas móveis e blocos ligáveis à rede para projectos de energia, mineração e infra-estruturas.",
          points: ["Contratos de longa duração", "Duches e sanitários permanentes", "Cobertura de Maputo a Pemba"],
        },
        {
          id: "eventos" as SectorId,
          title: "Eventos, Casamentos e Festivais",
          desc: "Trailers sanitários SMART com cabines separadas, unidades V.I.P. com lavatório e iluminação LED, mais urinóis de alto fluxo para zero filas.",
          points: ["Acabamentos executivos e VIP", "Assistência durante o evento", "Químicos e ambientadores incluídos"],
        },
      ],
    },
    services: {
      heading: "Serviços disponíveis",
      steps: [
        {
          num: "01",
          title: "Dimensionamento Técnico",
          desc: "Calculamos o número certo de unidades segundo o efectivo, turnos ou convidados.",
        },
        {
          num: "02",
          title: "Entrega e Instalação",
          desc: "Transporte próprio, nivelamento, ancoragem e ligação a água/esgoto quando aplicável.",
        },
        {
          num: "03",
          title: "Limpeza Programada",
          desc: "Aspiração, desinfecção, reposição de químicos sanitários, papel e álcool gel.",
        },
        {
          num: "04",
          title: "Gestão de Resíduos",
          desc: "Recolha e descarga de efluentes em destino licenciado com registo para auditoria.",
        },
      ],
      whyTitle: "Porquê Escolher a WC Toilet Rental Mozambique?",
      whyDesc:
        "Combinamos equipamentos sanitários de padrão sul-africano comprovado com a logística, engenharia e presença nacional da Obras Express em Moçambique.",
      whyCta: "Falar com a Equipa",
      pillars: [
        {
          title: "Equipamento de Alta Durabilidade",
          desc: "Cabines e trailers fabricados com matéria-prima virgem para resistir ao clima e uso intenso.",
        },
        {
          title: "Soluções Personalizadas",
          desc: "Planos flexíveis para aluguer diário, semanal ou anual, adaptados a obras, projectos e eventos.",
        },
        {
          title: "Cobertura em Todo o País",
          desc: "Operamos a partir de Maputo e Sandton com mobilização rápida para todas as províncias.",
        },
      ],
      coverageTitle: "Cobertura Nacional em Moçambique",
    },
    faq: {
      heading: "Perguntas Frequentes",
      sub: "Tudo o que precisa saber sobre o aluguer de sanitários portáteis e móveis.",
      items: [
        {
          q: "Que tipos de sanitários portáteis têm disponíveis para aluguer?",
          a: "Disponibilizamos cabines Smart Flush (descarga por recirculação), Smart Non-Flush para obras, Smart V.I.P. com lavatório e luz LED, Urinóis de 3 posições, Unidades SMART (duches, guaritas e ligação a esgoto) e Trailers Sanitários móveis.",
        },
        {
          q: "Fazem entrega e manutenção fora de Maputo?",
          a: "Sim. Mobilizamos equipas e equipamentos em Maputo, Matola, Beira, Nampula, Chimoio, Quelimane, Tete, Xai-Xai, Inhambane, Pemba e Lichinga.",
        },
        {
          q: "O aluguer inclui limpeza e químicos sanitários?",
          a: "A limpeza e manutenção são definidas no orçamento conforme o plano contratado. Para obras e projectos, consulte a nossa equipa para escolher a frequência adequada.",
        },
        {
          q: "O que são as Unidades SMART?",
          a: "São soluções modulares concebidas para projectos e estaleiros: Connect-a-Loo (ligação directa a esgoto), Connect-a-Shower (cabine de duche fechada), Bum on a Drum (ultra-compacto) e Guard Hut (guarita de segurança).",
        },
        {
          q: "Têm trailers sanitários para casamentos e eventos corporativos?",
          a: "Sim. Os Trailers Sanitários SMART oferecem cabines separadas para senhoras e homens, lavatórios com água corrente, espelhos e iluminação, ideais para eventos VIP.",
        },
        {
          q: "Como posso receber um orçamento rápido?",
          a: "Preencha o formulário abaixo, ligue para +258 84 2828 600 ou envie mensagem directa no WhatsApp com a cidade, número de unidades e duração pretendida.",
        },
      ],
    },
    contact: {
      heading: "Contactos e Endereços Oficiais",
      sub: "Equipa comercial e técnica da WC Toilet Rental Mozambique / Obras Express. Respondemos em até 24 horas úteis.",
      formTitle: "Pedir Orçamento Gratuito",
      formNote: "O pedido abre directamente no WhatsApp com todos os dados preenchidos para resposta imediata.",
      fields: {
        name: "Nome ou Empresa *",
        namePh: "Ex.: Construtora Moçambique Lda",
        phone: "Telefone / WhatsApp *",
        phonePh: "+258 84 000 0000",
        email: "Email (opcional)",
        emailPh: "nome@empresa.co.mz",
        sector: "Finalidade *",
        city: "Cidade / Localização *",
        product: "Equipamento pretendido *",
        quantity: "N.º de Unidades *",
        days: "Duração (dias) *",
        notes: "Detalhes adicionais",
        notesPh: "Datas previstas, local exacto da obra ou evento, frequência de limpeza...",
      },
      submitWhatsapp: "Enviar Pedido via WhatsApp",
      submitEmail: "Enviar por Email",
      successToast: "Pedido pronto! Abrimos o WhatsApp com os detalhes do seu orçamento.",
      officesHeading: "Todos os Endereços Obras Express",
      callLabel: "Ligar",
      emailLabel: "Email",
      whatsappFloat: "Falar no WhatsApp",
      footerCopy: "WC Toilet Rental Mozambique — Unidade de Sanitários Móveis da Obras Express Lda.",
    },
  },
  en: {
    brandSub: "Construction · Projects · Events",
    nav: {
      products: "Products",
      sectors: "Worksites & Events",
      services: "Services",
      faq: "FAQ",
      contact: "Contact",
      cta: "Request Quote",
    },
    hero: {
      eyebrow: "WC Toilet Rental Mozambique · Obras Express Group",
      title: "WC Toilet Rental Mozambique",
      description:
        "Portable toilets and VIP trailers for construction, projects and events. Equipment, transport and support tailored to your operation.",
      primaryCta: "Explore Products",
      secondaryCta: "Request Quote",
      slidePortable: "Portable Cabins",
      slideMobile: "VIP Mobile Trailers",
      stats: [
        { value: "11", label: "Mozambican cities covered" },
        { value: "24h", label: "Technical & quote response" },
        { value: "VIP", label: "Corporate event trailers" },
      ],
    },
    catalog: {
      heading: "Rental equipment",
      sub: "Portable cabins, SMART units, mobile trailers and sanitation accessories ready for rapid deployment.",
      allLabel: "All Products",
      viewExterior: "Exterior",
      viewInterior: "Interior",
      quoteBtn: "Request Quote",
      sectorTags: { obras: "Construction", projectos: "Projects", eventos: "Events" },
    },
    sectors: {
      heading: "Construction, projects & events",
      sub: "From active construction sites to multi-day festivals and remote camps, we size and maintain the right fleet for your operation.",
      items: [
        {
          id: "obras" as SectorId,
          title: "Construction & Worksites",
          desc: "Rugged Smart Flush, Non-Flush cabins, guard huts and urinals built for daily site conditions and easy repositioning as works progress.",
          points: ["Site HSE compliance", "Weekly pump-out & sanitization", "Direct worksite delivery"],
        },
        {
          id: "projectos" as SectorId,
          title: "Projects & Remote Camps",
          desc: "Connect-a-Loo, Connect-a-Shower, mobile kitchens and mains-connected setups for mining, energy and infrastructure projects.",
          points: ["Long-term rental agreements", "Portable showers & permanent fixtures", "Coverage from Maputo to Pemba"],
        },
        {
          id: "eventos" as SectorId,
          title: "Events, Weddings & Festivals",
          desc: "SMART mobile restroom trailers with separate ladies/gents cabins, V.I.P. toilets with wash basins & LED lighting, plus 3-station urinals.",
          points: ["Executive & VIP presentation", "On-site event servicing available", "Chemicals & air fresheners included"],
        },
      ],
    },
    services: {
      heading: "Available services",
      steps: [
        {
          num: "01",
          title: "Unit Sizing",
          desc: "We calculate the right unit count based on workforce shifts, guest volume and duration.",
        },
        {
          num: "02",
          title: "Delivery & Setup",
          desc: "Dedicated transport, levelling, wind anchoring and mains hook-up where required.",
        },
        {
          num: "03",
          title: "Scheduled Servicing",
          desc: "Vacuum pump-out, disinfection, odour-control chemicals, tissue and hand sanitizer refill.",
        },
        {
          num: "04",
          title: "Licensed Disposal",
          desc: "Safe effluent transport and disposal at licensed facilities with audit logs.",
        },
      ],
      whyTitle: "Why Choose WC Toilet Rental Mozambique?",
      whyDesc:
        "We pair proven South African portable sanitation engineering with Obras Express's logistics, technical team and nationwide footprint across Mozambique.",
      whyCta: "Talk to Our Team",
      pillars: [
        {
          title: "Heavy-Duty Durability",
          desc: "Units manufactured from virgin materials to handle Mozambique's climate and demanding sites.",
        },
        {
          title: "Custom Rental Plans",
          desc: "Flexible daily, weekly or multi-year packages for construction, projects and events.",
        },
        {
          title: "Nationwide Coverage",
          desc: "Operating from Maputo and Sandton with fast deployment to all provincial capitals.",
        },
      ],
      coverageTitle: "Nationwide Coverage in Mozambique",
    },
    faq: {
      heading: "Frequently Asked Questions",
      sub: "Key answers about renting portable toilets, SMART units and mobile restrooms in Mozambique.",
      items: [
        {
          q: "What portable toilets do you offer for rent?",
          a: "We rent Smart Flush (re-circulating flush), Smart Non-Flush for rugged sites, Smart V.I.P. units with basin and LED light, 3-Station Urinals, SMART modular units (showers, guard huts, sewer-connected loos) and SMART Mobile Restroom trailers.",
        },
        {
          q: "Do you deliver and service outside Maputo?",
          a: "Yes. We deploy and service units across Maputo, Matola, Beira, Nampula, Chimoio, Quelimane, Tete, Xai-Xai, Inhambane, Pemba and Lichinga.",
        },
        {
          q: "Are cleaning and sanitation chemicals included?",
          a: "Cleaning and maintenance are specified in your quote according to the chosen rental plan. For construction and projects, contact our team to agree on the servicing frequency.",
        },
        {
          q: "What are SMART Units?",
          a: "SMART Units are specialized modular solutions including Connect-a-Loo (direct sewer connection), Connect-a-Shower (enclosed portable shower), Bum on a Drum (compact unit) and SMART Guard Hut.",
        },
        {
          q: "Do you supply mobile restrooms for weddings and VIP events?",
          a: "Yes. Our SMART Mobile Restrooms feature separate ladies' and gents' facilities, flush toilets, mirrors and wash basins suited for weddings, corporate launches and VIP hospitality.",
        },
        {
          q: "How can I get a fast quote?",
          a: "Complete the quote form below, call +258 84 2828 600 or message us directly on WhatsApp with your location, unit count and rental period.",
        },
      ],
    },
    contact: {
      heading: "Official Contacts & Office Addresses",
      sub: "WC Toilet Rental Mozambique / Obras Express commercial & technical team. We respond within 24 business hours.",
      formTitle: "Request a Free Quote",
      formNote: "Submitting opens WhatsApp pre-filled with your details for immediate handling, or send by email.",
      fields: {
        name: "Name or Company *",
        namePh: "e.g. Mozambique Builders Ltd",
        phone: "Phone / WhatsApp *",
        phonePh: "+258 84 000 0000",
        email: "Email (optional)",
        emailPh: "name@company.co.mz",
        sector: "Application *",
        city: "City / Location *",
        product: "Preferred Equipment *",
        quantity: "Number of Units *",
        days: "Duration (days) *",
        notes: "Additional details",
        notesPh: "Target dates, exact worksite or venue address, servicing frequency...",
      },
      submitWhatsapp: "Send Quote via WhatsApp",
      submitEmail: "Send by Email",
      successToast: "Quote ready! Opening WhatsApp with your project details.",
      officesHeading: "All Obras Express Addresses",
      callLabel: "Call",
      emailLabel: "Email",
      whatsappFloat: "Chat on WhatsApp",
      footerCopy: "WC Toilet Rental Mozambique — Portable Sanitation Division of Obras Express Lda.",
    },
  },
} as const;