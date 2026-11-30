import {
  PrismaClient,
  UserRole,
  PlanInterval,
  BannerPosition,
} from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Limpando registros modelo anteriores...");
  await prisma.jobApplication.deleteMany();
  await prisma.job.deleteMany();
  await prisma.resume.deleteMany();
  await prisma.promoBanner.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.subscription.deleteMany();
  await prisma.businessImage.deleteMany();
  await prisma.business.deleteMany();
  await prisma.bannerFormatConfig.deleteMany();
  await prisma.subscriptionPlan.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();

  // 1. Planos de Assinatura (R$ 20,00/mês e R$ 200,00/ano)
  await prisma.subscriptionPlan.createMany({
    data: [
      {
        name: "Plano Mensal",
        code: "MENSAL",
        description:
          "Listagem completa no diretório empresarial com links diretos para WhatsApp e Instagram.",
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
        name: "Plano Anual (2 Meses Grátis)",
        code: "ANUAL",
        description:
          "Economia de R$ 40,00 no ano com destaque contínuo e prioridade nas buscas.",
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
    ],
  });

  // 2. Formatos de Banner Configuráveis
  await prisma.bannerFormatConfig.createMany({
    data: [
      {
        position: BannerPosition.HERO_CAROUSEL,
        name: "Carrossel Principal (Topo da Home)",
        description:
          "Exibição rotativa de máximo impacto na primeira dobra da página inicial.",
        dimensionsLabel: "1600x560px (Desktop) / Responsivo Mobile",
        priceCents: 9000,
        active: true,
      },
      {
        position: BannerPosition.MEIO_PAGINA,
        name: "Banner Horizontal Intermediário",
        description:
          "Posicionado estrategicamente entre a vitrine de empresas e o banco de carreiras.",
        dimensionsLabel: "1600x420px",
        priceCents: 6000,
        active: true,
      },
      {
        position: BannerPosition.DESTAQUE_CATEGORIA,
        name: "Destaque de Categoria",
        description:
          "Exibido no topo do diretório quando o visitante filtra uma categoria específica.",
        dimensionsLabel: "1600x420px",
        priceCents: 4500,
        active: true,
      },
    ],
  });

  // 3. Categorias Base do Diretório
  await prisma.category.createMany({
    data: [
      { name: "Advocacia & Jurídico", slug: "advocacia-juridico", icon: "Scale", sortOrder: 1 },
      { name: "Contabilidade & Finanças", slug: "contabilidade-financas", icon: "Calculator", sortOrder: 2 },
      { name: "Tecnologia & Sistemas", slug: "tecnologia-sistemas", icon: "Laptop", sortOrder: 3 },
      { name: "Saúde & Odontologia", slug: "saude-odontologia", icon: "Stethoscope", sortOrder: 4 },
      { name: "Engenharia & Arquitetura", slug: "engenharia-arquitetura", icon: "HardHat", sortOrder: 5 },
      { name: "Gastronomia & Eventos", slug: "gastronomia-eventos", icon: "Utensils", sortOrder: 6 },
      { name: "Consultoria Empresarial", slug: "consultoria-empresarial", icon: "Briefcase", sortOrder: 7 },
      { name: "Automotivo & Logística", slug: "automotivo-logistica", icon: "Car", sortOrder: 8 },
    ],
  });

  // 4. Conta Administrativa Principal
  const passwordHash = await bcrypt.hash("Senha@123", 10);
  await prisma.user.create({
    data: {
      name: "Administrador Geral",
      email: "admin@bancodenegocios.com.br",
      passwordHash,
      role: UserRole.ADMIN,
      isVerifiedBrother: true,
    },
  });

  console.log("Seed limpo concluído (somente planos, categorias, formatos de banner e admin).");
}

main()
  .catch((e) => {
    console.error("Erro no seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
