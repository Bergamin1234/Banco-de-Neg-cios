import { BannerPosition, PlanInterval } from "@prisma/client";
import type { PublicBannerItem } from "@/components/promo-banner-carousel";
import type { BusinessCardData } from "@/components/business-card";

export function hasDatabaseUrl(): boolean {
  const url = process.env.DATABASE_URL;
  if (!url) return false;
  if (process.env.VERCEL === "1" && (url.includes("localhost") || url.includes("127.0.0.1"))) {
    return false;
  }
  return true;
}

export const FALLBACK_CATEGORIES = [
  { id: "cat-1", name: "Advocacia & Jurídico", slug: "advocacia-juridico", icon: "Scale", description: null, sortOrder: 1, createdAt: new Date(), _count: { businesses: 0 } },
  { id: "cat-2", name: "Contabilidade & Finanças", slug: "contabilidade-financas", icon: "Calculator", description: null, sortOrder: 2, createdAt: new Date(), _count: { businesses: 0 } },
  { id: "cat-3", name: "Tecnologia & Sistemas", slug: "tecnologia-sistemas", icon: "Laptop", description: null, sortOrder: 3, createdAt: new Date(), _count: { businesses: 0 } },
  { id: "cat-4", name: "Saúde & Odontologia", slug: "saude-odontologia", icon: "Stethoscope", description: null, sortOrder: 4, createdAt: new Date(), _count: { businesses: 0 } },
  { id: "cat-5", name: "Engenharia & Arquitetura", slug: "engenharia-arquitetura", icon: "HardHat", description: null, sortOrder: 5, createdAt: new Date(), _count: { businesses: 0 } },
  { id: "cat-6", name: "Gastronomia & Eventos", slug: "gastronomia-eventos", icon: "Utensils", description: null, sortOrder: 6, createdAt: new Date(), _count: { businesses: 0 } },
  { id: "cat-7", name: "Consultoria Empresarial", slug: "consultoria-empresarial", icon: "Briefcase", description: null, sortOrder: 7, createdAt: new Date(), _count: { businesses: 0 } },
  { id: "cat-8", name: "Automotivo & Logística", slug: "automotivo-logistica", icon: "Car", description: null, sortOrder: 8, createdAt: new Date(), _count: { businesses: 0 } },
];

export const FALLBACK_HERO_BANNERS: PublicBannerItem[] = [];

export const FALLBACK_MID_BANNER: PublicBannerItem | null = null;

export const FALLBACK_BUSINESSES: (BusinessCardData & {
  userId: string;
  categoryId: string;
  servicesText: string | null;
  openingHours: string | null;
  coverUrl: string | null;
  phone: string | null;
  website: string | null;
  address: string | null;
  status: "ATIVO";
  viewsCount: number;
  whatsappClicks: number;
  instagramClicks: number;
  images: { id: string; url: string; caption: string | null }[];
  jobs: { id: string; title: string; city: string; state: string; workModel: "PRESENCIAL" | "HIBRIDO" | "REMOTO" }[];
  user: { id: string; name: string; isVerifiedBrother: boolean; loja: string | null };
})[] = [];

export const FALLBACK_PLANS = [
  {
    id: "plan-1",
    name: "Plano Mensal",
    code: "MENSAL",
    description: "Listagem completa no diretório empresarial com links diretos para WhatsApp e Instagram.",
    priceCents: 2000,
    interval: PlanInterval.MONTHLY,
    graceDays: 5,
    features: [
      "Página exclusiva da empresa com SEO e Open Graph",
      "Botão direto de WhatsApp com mensagem contextual",
      "Link rápido para Instagram, site e localização",
      "Galeria de fotos de produtos e serviços",
      "Publicação gratuita de vagas de emprego",
      "Gerador de artes para Feed e Stories/Status",
    ],
    active: true,
  },
  {
    id: "plan-2",
    name: "Plano Anual (2 Meses Grátis)",
    code: "ANUAL",
    description: "Economia de R$ 40,00 no ano com destaque contínuo e prioridade nas buscas.",
    priceCents: 20000,
    interval: PlanInterval.YEARLY,
    graceDays: 5,
    features: [
      "Todos os benefícios do Plano Mensal",
      "Economia imediata de R$ 40,00 (2 meses grátis)",
      "Selo de Anunciante Anual Verificado",
      "Renovação única anual sem preocupação mensal",
      "Publicação ilimitada de vagas de emprego",
      "Gerador de artes para Feed e Stories/Status",
    ],
    active: true,
  },
];

export const FALLBACK_BANNER_FORMATS = [
  { id: "bf-1", position: BannerPosition.HERO_CAROUSEL, name: "Carrossel Principal (Topo da Home)", dimensionsLabel: "1600x560px", priceCents: 9000, active: true },
  { id: "bf-2", position: BannerPosition.MEIO_PAGINA, name: "Banner Horizontal Intermediário", dimensionsLabel: "1600x420px", priceCents: 6000, active: true },
  { id: "bf-3", position: BannerPosition.DESTAQUE_CATEGORIA, name: "Destaque de Categoria", dimensionsLabel: "1600x420px", priceCents: 4500, active: true },
];

export const FALLBACK_JOBS: {
  id: string;
  businessId: string;
  title: string;
  description: string;
  requirements: string | null;
  area: string;
  city: string;
  state: string;
  workModel: "PRESENCIAL" | "HIBRIDO" | "REMOTO";
  contractType: "CLT" | "PJ" | "ESTAGIO" | "JOVEM_APRENDIZ" | "FREELANCER";
  salaryRange: string | null;
  contactWhatsapp: string | null;
  contactEmail: string | null;
  active: boolean;
  viewsCount: number;
  createdAt: Date;
  business: { id: string; name: string; slug: string; logoUrl: string | null; city: string; state: string };
}[] = [];
