import {
  PrismaClient,
  UserRole,
  PlanInterval,
  BannerPosition,
} from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Sincronizando configurações base (seed seguro e idempotente)...");

  // 1. Planos de Assinatura (R$ 20,00/mês e R$ 200,00/ano)
  const plans = [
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
  ];

  for (const plan of plans) {
    await prisma.subscriptionPlan.upsert({
      where: { code: plan.code },
      update: {},
      create: plan,
    });
  }

  // 2. Formatos de Banner Configuráveis
  const bannerFormats = [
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
  ];

  for (const fmt of bannerFormats) {
    await prisma.bannerFormatConfig.upsert({
      where: { position: fmt.position },
      update: {},
      create: fmt,
    });
  }

  // 3. Categorias Base do Diretório
  const categories = [
    { name: "Advocacia & Jurídico", slug: "advocacia-juridico", icon: "Scale", sortOrder: 1 },
    { name: "Contabilidade & Finanças", slug: "contabilidade-financas", icon: "Calculator", sortOrder: 2 },
    { name: "Tecnologia & Sistemas", slug: "tecnologia-sistemas", icon: "Laptop", sortOrder: 3 },
    { name: "Saúde & Odontologia", slug: "saude-odontologia", icon: "Stethoscope", sortOrder: 4 },
    { name: "Engenharia & Arquitetura", slug: "engenharia-arquitetura", icon: "HardHat", sortOrder: 5 },
    { name: "Gastronomia & Eventos", slug: "gastronomia-eventos", icon: "Utensils", sortOrder: 6 },
    { name: "Consultoria Empresarial", slug: "consultoria-empresarial", icon: "Briefcase", sortOrder: 7 },
    { name: "Automotivo & Logística", slug: "automotivo-logistica", icon: "Car", sortOrder: 8 },
  ];

  for (const cat of categories) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
  }

  // 4. Conta Administrativa Principal (credenciais lidas exclusivamente de variáveis de ambiente)
  const adminEmail = (process.env.ADMIN_EMAIL || "admin@bancodenegocios.com.br")
    .toLowerCase()
    .trim();
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminPassword || adminPassword.length < 12) {
    console.warn(
      "Aviso: ADMIN_PASSWORD não definida (ou menor que 12 caracteres). Defina ADMIN_PASSWORD no .env ou na Vercel para criar/atualizar a senha administrativa."
    );
  } else {
    const passwordHash = await bcrypt.hash(adminPassword, 12);
    await prisma.user.upsert({
      where: { email: adminEmail },
      update: {
        passwordHash,
        role: UserRole.ADMIN,
        isVerifiedBrother: true,
      },
      create: {
        name: "Administrador Geral",
        email: adminEmail,
        passwordHash,
        role: UserRole.ADMIN,
        isVerifiedBrother: true,
      },
    });
    console.log(`Conta administrativa sincronizada com segurança para: ${adminEmail}`);
  }

  console.log("Seed concluído sem sobrescrever registros reais.");
}

main()
  .catch((e) => {
    console.error("Erro no seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
