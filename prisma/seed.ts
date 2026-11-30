import {
  PrismaClient,
  UserRole,
  BusinessStatus,
  PlanInterval,
  SubscriptionStatus,
  PaymentReferenceType,
  PaymentStatus,
  BannerPosition,
  BannerStatus,
  ResumeAffiliation,
  WorkModel,
  ContractType,
  ApplicationStatus,
} from "@prisma/client";
import bcrypt from "bcryptjs";
import { mkdir, writeFile } from "fs/promises";
import path from "path";

const prisma = new PrismaClient();

function createLogoSvg(initials: string, bg: string, accent: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
  <defs>
    <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${bg}" />
      <stop offset="100%" stop-color="#071326" />
    </linearGradient>
  </defs>
  <rect width="400" height="400" rx="48" fill="url(#g)" />
  <rect x="20" y="20" width="360" height="360" rx="36" fill="none" stroke="${accent}" stroke-width="4" stroke-opacity="0.6" />
  <text x="200" y="228" font-family="Arial, sans-serif" font-size="112" font-weight="bold" fill="${accent}" text-anchor="middle">${initials}</text>
</svg>`;
}

function createBannerSvg(
  title: string,
  subtitle: string,
  badge: string,
  width = 1600,
  height = 560,
  primary = "#0F2544",
  accent = "#C9A227"
): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#071224" />
      <stop offset="55%" stop-color="${primary}" />
      <stop offset="100%" stop-color="#1D3F72" />
    </linearGradient>
  </defs>
  <rect width="${width}" height="${height}" fill="url(#bg)" />
  <circle cx="${width - 180}" cy="110" r="260" fill="${accent}" fill-opacity="0.10" />
  <circle cx="${width - 80}" cy="${height - 60}" r="180" fill="${accent}" fill-opacity="0.14" />
  <rect x="64" y="64" width="290" height="46" rx="23" fill="${accent}" />
  <text x="209" y="94" font-family="Arial, sans-serif" font-size="20" font-weight="bold" fill="#0F2544" text-anchor="middle">${badge}</text>
  <text x="64" y="215" font-family="Arial, sans-serif" font-size="56" font-weight="bold" fill="#FFFFFF">${title}</text>
  <text x="64" y="285" font-family="Arial, sans-serif" font-size="28" fill="#E2E8F0">${subtitle}</text>
  <rect x="64" y="355" width="330" height="64" rx="14" fill="${accent}" />
  <text x="229" y="396" font-family="Arial, sans-serif" font-size="24" font-weight="bold" fill="#0F2544" text-anchor="middle">Falar no WhatsApp Agora →</text>
</svg>`;
}

function createSamplePdfBuffer(candidateName: string, roleTitle: string): Buffer {
  const safeName = candidateName.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const safeRole = roleTitle.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const content = `%PDF-1.4
1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj
2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj
3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj
4 0 obj << /Length 195 >> stream
BT
/F1 20 Tf
50 770 Td
(BANCO DE NEGOCIOS - CURRICULO PROFISSIONAL) Tj
/F1 14 Tf
0 -40 Td
(Candidato: ${safeName}) Tj
0 -26 Td
(Cargo Pretendido: ${safeRole}) Tj
0 -26 Td
(Documento verificado conforme LGPD.) Tj
ET
endstream endobj
5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj
xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000241 00000 n 
0000000488 00000 n 
trailer << /Size 6 /Root 1 0 R >>
startxref
556
%%EOF`;
  return Buffer.from(content, "utf-8");
}

async function generateSeedAssets() {
  const seedDir = path.join(process.cwd(), "public", "seed");
  await mkdir(seedDir, { recursive: true });

  const logos = [
    { file: "logo-monteiro.svg", initials: "MA", bg: "#0F2544", accent: "#C9A227" },
    { file: "logo-vale.svg", initials: "VC", bg: "#14335C", accent: "#DFBE4B" },
    { file: "logo-hiram.svg", initials: "HT", bg: "#0B1E38", accent: "#C9A227" },
    { file: "logo-odonto.svg", initials: "OP", bg: "#0F3D5E", accent: "#E5C148" },
    { file: "logo-prumo.svg", initials: "PE", bg: "#1B2E4B", accent: "#C9A227" },
    { file: "logo-dompedro.svg", initials: "DP", bg: "#2B1820", accent: "#C9A227" },
  ];

  for (const l of logos) {
    await writeFile(path.join(seedDir, l.file), createLogoSvg(l.initials, l.bg, l.accent), "utf-8");
  }

  const banners = [
    {
      file: "banner-hero-1.svg",
      title: "Hiram Tech — Sistemas & IA Corporativa",
      subtitle: "Condição especial de 20% OFF para empresas de Irmãos no Plano Anual",
      badge: "DESTAQUE NACIONAL",
      w: 1600,
      h: 560,
    },
    {
      file: "banner-hero-2.svg",
      title: "Monteiro & Associados Advocacia Empresarial",
      subtitle: "Diagnóstico Societário, Tributário e Proteção Patrimonial",
      badge: "ASSESSORIA JURÍDICA",
      w: 1600,
      h: 560,
    },
    {
      file: "banner-mid-1.svg",
      title: "Vale Contabilidade Consultiva — Abertura de CNPJ Grátis",
      subtitle: "Planejamento tributário completo para empresas e profissionais liberais",
      badge: "OFERTA EXCLUSIVA",
      w: 1600,
      h: 420,
    },
    {
      file: "banner-cat-tech.svg",
      title: "Automação Comercial & WhatsApp CRM — Hiram Tech",
      subtitle: "Implante atendimento inteligente na sua empresa em até 7 dias",
      badge: "TECNOLOGIA EM DESTAQUE",
      w: 1600,
      h: 420,
    },
  ];

  for (const b of banners) {
    await writeFile(
      path.join(seedDir, b.file),
      createBannerSvg(b.title, b.subtitle, b.badge, b.w, b.h),
      "utf-8"
    );
  }

  await writeFile(
    path.join(seedDir, "curriculo-carlos.pdf"),
    createSamplePdfBuffer("Carlos Eduardo Almeida", "Gerente de Operacoes e Logistica")
  );
  await writeFile(
    path.join(seedDir, "curriculo-lucas.pdf"),
    createSamplePdfBuffer("Lucas Gabriel Ferreira", "Desenvolvedor Full-Stack Pleno")
  );
  await writeFile(
    path.join(seedDir, "curriculo-mariana.pdf"),
    createSamplePdfBuffer("Mariana Helena Costa", "Analista Financeira e Controladoria")
  );
  await writeFile(
    path.join(seedDir, "curriculo-rafael.pdf"),
    createSamplePdfBuffer("Rafael Souza Martins", "Executivo Comercial B2B")
  );
}

async function main() {
  console.log("Gerando ativos visuais e PDFs de seed...");
  try {
    await generateSeedAssets();
  } catch {
    console.log("Ativos estáticos já presentes em public/seed.");
  }

  console.log("Limpando dados anteriores para seed idempotente...");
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

  const passwordHash = await bcrypt.hash("Senha@123", 10);

  // 1. Planos de Assinatura (R$ 20,00/mês e R$ 200,00/ano)
  const monthlyPlan = await prisma.subscriptionPlan.create({
    data: {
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
  });

  const yearlyPlan = await prisma.subscriptionPlan.create({
    data: {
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
  });

  // 2. Formatos de Banner Configuráveis
  await prisma.bannerFormatConfig.createMany({
    data: [
      {
        position: BannerPosition.HERO_CAROUSEL,
        name: "Carrossel Principal (Topo da Home)",
        description: "Exibição rotativa de máximo impacto na primeira dobra da página inicial.",
        dimensionsLabel: "1600x560px (Desktop) / Responsivo Mobile",
        priceCents: 9000,
        active: true,
      },
      {
        position: BannerPosition.MEIO_PAGINA,
        name: "Banner Horizontal Intermediário",
        description: "Posicionado estrategicamente entre a vitrine de empresas e o banco de carreiras.",
        dimensionsLabel: "1600x420px",
        priceCents: 6000,
        active: true,
      },
      {
        position: BannerPosition.DESTAQUE_CATEGORIA,
        name: "Destaque de Categoria",
        description: "Exibido no topo do diretório quando o visitante filtra uma categoria específica.",
        dimensionsLabel: "1600x420px",
        priceCents: 4500,
        active: true,
      },
    ],
  });

  // 3. Categorias
  const categoriesData = [
    { name: "Advocacia & Jurídico", slug: "advocacia-juridico", icon: "Scale", sortOrder: 1 },
    { name: "Contabilidade & Finanças", slug: "contabilidade-financas", icon: "Calculator", sortOrder: 2 },
    { name: "Tecnologia & Sistemas", slug: "tecnologia-sistemas", icon: "Laptop", sortOrder: 3 },
    { name: "Saúde & Odontologia", slug: "saude-odontologia", icon: "Stethoscope", sortOrder: 4 },
    { name: "Engenharia & Arquitetura", slug: "engenharia-arquitetura", icon: "HardHat", sortOrder: 5 },
    { name: "Gastronomia & Eventos", slug: "gastronomia-eventos", icon: "Utensils", sortOrder: 6 },
    { name: "Consultoria Empresarial", slug: "consultoria-empresarial", icon: "Briefcase", sortOrder: 7 },
    { name: "Automotivo & Logística", slug: "automotivo-logistica", icon: "Car", sortOrder: 8 },
  ];

  const categoryMap: Record<string, string> = {};
  for (const cat of categoriesData) {
    const created = await prisma.category.create({ data: cat });
    categoryMap[cat.slug] = created.id;
  }

  // 4. Usuário Administrador
  await prisma.user.create({
    data: {
      name: "Ir. Administrador Geral",
      email: "admin@bancodenegocios.com.br",
      passwordHash,
      role: UserRole.ADMIN,
      phone: "11999990000",
      loja: "ARLS Acácia do Oriente nº 42",
      cim: "148920",
      isVerifiedBrother: true,
    },
  });

  // 5. Empresas e Irmãos Empreendedores
  const now = new Date();
  const plus30Days = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  const plus365Days = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);

  const businessesSeed = [
    {
      user: {
        name: "Dr. Henrique Monteiro",
        email: "contato@monteiroadvocacia.com.br",
        phone: "11988112233",
        loja: "ARLS Fraternidade Paulista nº 108",
        cim: "204511",
        isVerifiedBrother: true,
      },
      business: {
        categoryId: categoryMap["advocacia-juridico"],
        name: "Monteiro & Associados Advocacia Empresarial",
        slug: "monteiro-associados-advocacia",
        headline: "Direito Empresarial, Tributário e Planejamento Patrimonial com ética e excelência.",
        description:
          "Escritório com mais de 15 anos de atuação na assessoria jurídica preventiva e contenciosa para empresas de pequeno, médio e grande porte. Atendimento personalizado para Irmãos empreendedores em contratos societários, holding familiar, recuperação de créditos tributários e compliance trabalhista.",
        servicesText:
          "• Planejamento Societário e Holding Familiar\n• Recuperação Tributária Administrativa e Judicial\n• Assessoria Trabalhista Preventiva para Empresas\n• Contratos Comerciais e Propriedade Intelectual",
        openingHours: "Segunda a Sexta, das 08h30 às 18h30",
        logoUrl: "/seed/logo-monteiro.svg",
        coverUrl: "/seed/banner-hero-2.svg",
        phone: "1132445566",
        whatsapp: "11988112233",
        instagram: "@monteiroadvocacia.br",
        website: "https://monteiroadvocacia.com.br",
        city: "São Paulo",
        state: "SP",
        address: "Av. Paulista, 1578, Conj. 904 — Bela Vista",
        featured: true,
        status: BusinessStatus.ATIVO,
        viewsCount: 428,
        whatsappClicks: 74,
        instagramClicks: 39,
      },
      plan: yearlyPlan,
      periodEnd: plus365Days,
    },
    {
      user: {
        name: "Roberto Vale",
        email: "diretoria@valecontabil.com.br",
        phone: "31997445566",
        loja: "ARLS Estrela de Minas nº 77",
        cim: "198332",
        isVerifiedBrother: true,
      },
      business: {
        categoryId: categoryMap["contabilidade-financas"],
        name: "Vale Contabilidade & BPO Financeiro",
        slug: "vale-contabilidade-bpo",
        headline: "Contabilidade consultiva digital e gestão financeira terceirizada para sua empresa crescer.",
        description:
          "Especialistas em contabilidade consultiva, enquadramento tributário inteligente (Simples Nacional, Lucro Presumido e Lucro Real) e BPO Financeiro completo. Oferecemos isenção na taxa de abertura de empresa para negócios da nossa rede fraterna.",
        servicesText:
          "• Abertura, Alteração e Regularização de Empresas\n• Contabilidade Digital e Fiscal Mensal\n• BPO Financeiro e Fluxo de Caixa Diário\n• Imposto de Renda Pessoa Física e Jurídica",
        openingHours: "Segunda a Sexta, das 08h00 às 18h00",
        logoUrl: "/seed/logo-vale.svg",
        coverUrl: "/seed/banner-mid-1.svg",
        phone: "3133221100",
        whatsapp: "31997445566",
        instagram: "@valecontabilconsultiva",
        website: "https://valecontabil.com.br",
        city: "Belo Horizonte",
        state: "MG",
        address: "Av. do Contorno, 6500, Sala 502 — Savassi",
        featured: true,
        status: BusinessStatus.ATIVO,
        viewsCount: 365,
        whatsappClicks: 62,
        instagramClicks: 28,
      },
      plan: monthlyPlan,
      periodEnd: plus30Days,
    },
    {
      user: {
        name: "André Nogueira",
        email: "comercial@hiramtech.com.br",
        phone: "41996118899",
        loja: "ARLS Luz e Sabedoria nº 33",
        cim: "312098",
        isVerifiedBrother: true,
      },
      business: {
        categoryId: categoryMap["tecnologia-sistemas"],
        name: "Hiram Tech — Software, CRM & Automação",
        slug: "hiram-tech-software-automacao",
        headline: "Desenvolvimento de sistemas web, aplicativos e automação de vendas no WhatsApp.",
        description:
          "Transformamos a operação comercial e produtiva da sua empresa com software sob medida, integrações de ERP, chatbots oficiais para WhatsApp Business API e painéis de Business Intelligence. Condições diferenciadas para Irmãos.",
        servicesText:
          "• Desenvolvimento de Sistemas Web e Aplicativos Mobile\n• Automação de Atendimento no WhatsApp e CRM\n• Criação de Sites Institucionais de Alta Conversão\n• Consultoria em Inteligência Artificial e Dados",
        openingHours: "Segunda a Sexta, das 09h00 às 18h30",
        logoUrl: "/seed/logo-hiram.svg",
        coverUrl: "/seed/banner-hero-1.svg",
        phone: "4130228899",
        whatsapp: "41996118899",
        instagram: "@hiramtech.oficial",
        website: "https://hiramtech.com.br",
        city: "Curitiba",
        state: "PR",
        address: "Rua XV de Novembro, 1200, 11º andar — Centro",
        featured: true,
        status: BusinessStatus.ATIVO,
        viewsCount: 519,
        whatsappClicks: 96,
        instagramClicks: 54,
      },
      plan: yearlyPlan,
      periodEnd: plus365Days,
    },
    {
      user: {
        name: "Dr. Marcelo Tavares",
        email: "clinica@odontopremium.com.br",
        phone: "21995223344",
        loja: "ARLS União e Trabalho nº 15",
        cim: "176409",
        isVerifiedBrother: true,
      },
      business: {
        categoryId: categoryMap["saude-odontologia"],
        name: "OdontoPremium Implantes & Estética Oral",
        slug: "odontopremium-implantes-estetica",
        headline: "Implantodontia digital, lentes em porcelana e reabilitação oral humanizada.",
        description:
          "Clínica odontológica multidisciplinar equipada com scanner intraoral 3D e centro radiológico próprio. Tabela especial de convênio fraterno estendida para familiares diretos, DeMolays e Filhas de Jó.",
        servicesText:
          "• Implantes Dentários Guiados sem Cortes\n• Lentes de Contato Dental e Clareamento a Laser\n• Ortodontia com Alinhadores Invisíveis\n• Prevenção e Odontopediatria",
        openingHours: "Segunda a Sábado, das 08h00 às 19h00",
        logoUrl: "/seed/logo-odonto.svg",
        coverUrl: null,
        phone: "2125443322",
        whatsapp: "21995223344",
        instagram: "@odontopremium.rj",
        website: "https://odontopremium.com.br",
        city: "Rio de Janeiro",
        state: "RJ",
        address: "Av. das Américas, 3500, Bloco 4 — Barra da Tijuca",
        featured: true,
        status: BusinessStatus.ATIVO,
        viewsCount: 284,
        whatsappClicks: 51,
        instagramClicks: 44,
      },
      plan: monthlyPlan,
      periodEnd: plus30Days,
    },
    {
      user: {
        name: "Eng. Fernando Barreto",
        email: "engenharia@prumoestruturas.com.br",
        phone: "51994337788",
        loja: "ARLS Ordem e Progresso nº 210",
        cim: "258740",
        isVerifiedBrother: true,
      },
      business: {
        categoryId: categoryMap["engenharia-arquitetura"],
        name: "Prumo Engenharia & Obras Corporativas",
        slug: "prumo-engenharia-obras",
        headline: "Projetos complementares, reformas comerciais, laudos técnicos e energia solar.",
        description:
          "Atuamos com gerenciamento completo de obras comerciais, galpões logísticos, clínicas, projetos de prevenção contra incêndio (PPCI) e usinas fotovoltaicas com garantia de performance.",
        servicesText:
          "• Gerenciamento e Execução de Obras Comerciais\n• Projetos Estruturais, Elétricos e Hidrossanitários\n• Sistemas de Energia Solar Fotovoltaica\n• Laudos Técnicos, AVCB/PPCI e Perícias",
        openingHours: "Segunda a Sexta, das 08h00 às 17h30",
        logoUrl: "/seed/logo-prumo.svg",
        coverUrl: null,
        phone: "5133887766",
        whatsapp: "51994337788",
        instagram: "@prumoengenharia.rs",
        website: "https://prumoengenharia.com.br",
        city: "Porto Alegre",
        state: "RS",
        address: "Av. Carlos Gomes, 700 — Boa Vista",
        featured: false,
        status: BusinessStatus.ATIVO,
        viewsCount: 192,
        whatsappClicks: 29,
        instagramClicks: 17,
      },
      plan: monthlyPlan,
      periodEnd: plus30Days,
    },
    {
      user: {
        name: "Chef Gustavo Peixoto",
        email: "bistro@dompedrogastronomia.com.br",
        phone: "61993112200",
        loja: "ARLS Cavaleiros da Paz nº 64",
        cim: "289115",
        isVerifiedBrother: false,
      },
      business: {
        categoryId: categoryMap["gastronomia-eventos"],
        name: "Dom Pedro Gastronomia & Buffet Fraterno",
        slug: "dom-pedro-gastronomia-buffet",
        headline: "Buffet completo para banquetes rituais, ágapes, eventos corporativos e bodas.",
        description:
          "Cozinha autoral e serviço completo de garçons, louças e bebidas para jantares institucionais, eventos empresariais e confraternizações em todo o Distrito Federal.",
        servicesText:
          "• Buffet para Eventos e Confraternizações\n• Coffee Break Corporativo\n• Cardápios Personalizados e Harmonização",
        openingHours: "Terça a Domingo, das 10h00 às 22h00",
        logoUrl: "/seed/logo-dompedro.svg",
        coverUrl: null,
        phone: "6132110099",
        whatsapp: "61993112200",
        instagram: "@dompedrogastronomia",
        website: "",
        city: "Brasília",
        state: "DF",
        address: "CLS 405 Bloco C Loja 12 — Asa Sul",
        featured: false,
        status: BusinessStatus.EM_ANALISE,
        viewsCount: 18,
        whatsappClicks: 3,
        instagramClicks: 2,
      },
      plan: monthlyPlan,
      periodEnd: plus30Days,
    },
  ];

  const createdBusinesses: Record<string, { id: string; userId: string }> = {};

  for (const item of businessesSeed) {
    const user = await prisma.user.create({
      data: {
        ...item.user,
        passwordHash,
        role: UserRole.EMPRESA,
      },
    });

    const business = await prisma.business.create({
      data: {
        ...item.business,
        userId: user.id,
      },
    });

    createdBusinesses[item.business.slug] = { id: business.id, userId: user.id };

    await prisma.businessImage.createMany({
      data: [
        {
          businessId: business.id,
          url: item.business.logoUrl || "/seed/logo-hiram.svg",
          caption: `Identidade institucional — ${item.business.name}`,
          sortOrder: 1,
        },
      ],
    });

    const graceEndsAt = new Date(item.periodEnd.getTime() + 5 * 24 * 60 * 60 * 1000);
    const subscription = await prisma.subscription.create({
      data: {
        businessId: business.id,
        planId: item.plan.id,
        status: SubscriptionStatus.ACTIVE,
        currentPeriodStart: now,
        currentPeriodEnd: item.periodEnd,
        graceEndsAt,
        paymentMethod: "PIX",
      },
    });

    await prisma.payment.create({
      data: {
        userId: user.id,
        referenceType: PaymentReferenceType.SUBSCRIPTION,
        referenceId: subscription.id,
        amountCents: item.plan.priceCents,
        status: PaymentStatus.PAID,
        provider: "MOCK",
        paymentMethod: "PIX",
        paidAt: now,
      },
    });
  }

  // 6. Banners Promocionais Pagos
  const banner1 = await prisma.promoBanner.create({
    data: {
      businessId: createdBusinesses["hiram-tech-software-automacao"].id,
      title: "Hiram Tech — Sistemas & Automação de WhatsApp com 20% OFF",
      subtitle: "Modernize o atendimento da sua empresa com condições exclusivas da rede",
      imageUrl: "/seed/banner-hero-1.svg",
      mobileImageUrl: "/seed/banner-hero-1.svg",
      whatsappNumber: "41996118899",
      whatsappMessage: "Olá! Vi o banner de destaque da Hiram Tech no Banco de Negócios e quero saber sobre os 20% OFF.",
      instagramHandle: "@hiramtech.oficial",
      position: BannerPosition.HERO_CAROUSEL,
      priceCents: 9000,
      startDate: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
      endDate: plus30Days,
      status: BannerStatus.ATIVO,
      viewsCount: 1240,
      clicksCount: 94,
    },
  });

  const banner2 = await prisma.promoBanner.create({
    data: {
      businessId: createdBusinesses["monteiro-associados-advocacia"].id,
      title: "Diagnóstico Tributário e Holding Familiar — Monteiro Advocacia",
      subtitle: "Agende uma reunião estratégica com nossa equipe especializada",
      imageUrl: "/seed/banner-hero-2.svg",
      mobileImageUrl: "/seed/banner-hero-2.svg",
      whatsappNumber: "11988112233",
      whatsappMessage: "Olá! Vi o banner da Monteiro Advocacia no Banco de Negócios e gostaria de agendar um diagnóstico.",
      instagramHandle: "@monteiroadvocacia.br",
      position: BannerPosition.HERO_CAROUSEL,
      priceCents: 9000,
      startDate: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
      endDate: plus30Days,
      status: BannerStatus.ATIVO,
      viewsCount: 980,
      clicksCount: 71,
    },
  });

  const banner3 = await prisma.promoBanner.create({
    data: {
      businessId: createdBusinesses["vale-contabilidade-bpo"].id,
      title: "Abertura de CNPJ Gratuita + 1ª Mensalidade Isenta na Vale Contábil",
      subtitle: "Contabilidade digital consultiva para empresas e profissionais liberais",
      imageUrl: "/seed/banner-mid-1.svg",
      mobileImageUrl: "/seed/banner-mid-1.svg",
      whatsappNumber: "31997445566",
      whatsappMessage: "Olá! Vi a promoção da Vale Contabilidade no Banco de Negócios e quero saber mais.",
      instagramHandle: "@valecontabilconsultiva",
      position: BannerPosition.MEIO_PAGINA,
      priceCents: 6000,
      startDate: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
      endDate: plus30Days,
      status: BannerStatus.ATIVO,
      viewsCount: 830,
      clicksCount: 58,
    },
  });

  const banner4 = await prisma.promoBanner.create({
    data: {
      businessId: createdBusinesses["hiram-tech-software-automacao"].id,
      categoryId: categoryMap["tecnologia-sistemas"],
      title: "CRM Integrado ao WhatsApp para Equipes Comerciais",
      subtitle: "Centralize todos os vendedores em um único número com métricas em tempo real",
      imageUrl: "/seed/banner-cat-tech.svg",
      mobileImageUrl: "/seed/banner-cat-tech.svg",
      whatsappNumber: "41996118899",
      whatsappMessage: "Olá! Vi o banner na categoria Tecnologia no Banco de Negócios.",
      instagramHandle: "@hiramtech.oficial",
      position: BannerPosition.DESTAQUE_CATEGORIA,
      priceCents: 4500,
      startDate: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
      endDate: plus30Days,
      status: BannerStatus.ATIVO,
      viewsCount: 410,
      clicksCount: 33,
    },
  });

  for (const b of [banner1, banner2, banner3, banner4]) {
    const owner = Object.values(createdBusinesses).find((x) => x.id === b.businessId);
    if (owner) {
      await prisma.payment.create({
        data: {
          userId: owner.userId,
          referenceType: PaymentReferenceType.BANNER,
          referenceId: b.id,
          amountCents: b.priceCents,
          status: PaymentStatus.PAID,
          provider: "MOCK",
          paymentMethod: "PIX",
          paidAt: now,
        },
      });
    }
  }

  // 7. Currículos Gratuitos (4 vínculos: MACOM, DEMOLAY, FDJ, COMUNIDADE)
  const resumesSeed = [
    {
      user: {
        name: "Carlos Eduardo Almeida",
        email: "carlos.macom@email.com",
        phone: "11991234501",
        loja: "ARLS Cruzeiro do Sul nº 88",
        cim: "231450",
        isVerifiedBrother: true,
      },
      resume: {
        fullName: "Carlos Eduardo Almeida",
        affiliation: ResumeAffiliation.MACOM,
        headline: "Gerente de Operações, Compras & Supply Chain",
        area: "Administração & Logística",
        summary:
          "Administrador com MBA em Gestão Estratégica de Operações e 12 anos liderando centros de distribuição, compras estratégicas, negociação com fornecedores e redução de custos logísticos.",
        experiences:
          "• Gerente de Operações — TransBrasil Logística (2021 - Atual): Gestão de 65 colaboradores e redução de 18% no custo operacional.\n• Coordenador de Suprimentos — Grupo Aliança Industrial (2017 - 2021): Implantação de ERP SAP MM e S&OP.",
        education:
          "• MBA em Supply Chain & Logística — FGV\n• Bacharelado em Administração de Empresas — Mackenzie",
        city: "São Paulo",
        state: "SP",
        phone: "11991234501",
        whatsapp: "11991234501",
        linkedin: "https://linkedin.com/in/carlos-eduardo-almeida",
        pdfUrl: "/seed/curriculo-carlos.pdf",
        skills: ["Supply Chain", "Compras", "Liderança", "SAP", "KPIs", "Negociação"],
        isPublic: true,
        lgpdConsentAt: now,
        viewsCount: 64,
      },
    },
    {
      user: {
        name: "Lucas Gabriel Ferreira",
        email: "lucas.demolay@email.com",
        phone: "41992345602",
        loja: "Capítulo Curitiba da Ordem DeMolay",
        cim: null,
        isVerifiedBrother: false,
      },
      resume: {
        fullName: "Lucas Gabriel Ferreira",
        affiliation: ResumeAffiliation.DEMOLAY,
        headline: "Desenvolvedor Full-Stack (TypeScript, React, Next.js & Node.js)",
        area: "Tecnologia & Desenvolvimento",
        summary:
          "Sênior DeMolay e Engenheiro de Software com 4 anos de experiência construindo aplicações SaaS escaláveis, APIs REST, integrações de pagamento PIX e interfaces modernas orientadas a resultados.",
        experiences:
          "• Desenvolvedor Full-Stack Pleno — NexaCloud Sistemas (2023 - Atual): Arquitetura em Next.js, PostgreSQL, Prisma e Docker.\n• Desenvolvedor Front-End Júnior — Studio Web Sul (2021 - 2023): Criação de portais e dashboards em React.",
        education:
          "• Bacharelado em Engenharia de Software — UTFPR",
        city: "Curitiba",
        state: "PR",
        phone: "41992345602",
        whatsapp: "41992345602",
        linkedin: "https://linkedin.com/in/lucas-gabriel-ferreira",
        pdfUrl: "/seed/curriculo-lucas.pdf",
        skills: ["TypeScript", "React", "Next.js", "Node.js", "PostgreSQL", "Docker"],
        isPublic: true,
        lgpdConsentAt: now,
        viewsCount: 91,
      },
    },
    {
      user: {
        name: "Mariana Helena Costa",
        email: "mariana.fdj@email.com",
        phone: "31993456703",
        loja: "Bethel #12 Horizonte das Acácias — FDJ",
        cim: null,
        isVerifiedBrother: false,
      },
      resume: {
        fullName: "Mariana Helena Costa",
        affiliation: ResumeAffiliation.FDJ,
        headline: "Analista Financeira Pleno | Controladoria, DRE & Power BI",
        area: "Finanças & Contabilidade",
        summary:
          "Membro das Filhas de Jó Internacional, graduada em Ciências Contábeis com forte atuação em planejamento financeiro (FP&A), conciliação bancária, fluxo de caixa projetado e dashboards em Power BI.",
        experiences:
          "• Analista Financeira — Grupo Minas Saúde (2022 - Atual): Elaboração de DRE gerencial, orçamento anual e indicadores financeiros.\n• Assistente de Controladoria — Atlas Consultoria (2020 - 2022): Contas a pagar/receber e automação em Excel/Power BI.",
        education:
          "• Bacharelado em Ciências Contábeis — UFMG",
        city: "Belo Horizonte",
        state: "MG",
        phone: "31993456703",
        whatsapp: "31993456703",
        linkedin: "https://linkedin.com/in/mariana-helena-costa",
        pdfUrl: "/seed/curriculo-mariana.pdf",
        skills: ["FP&A", "Controladoria", "Power BI", "Excel Avançado", "DRE", "Fluxo de Caixa"],
        isPublic: true,
        lgpdConsentAt: now,
        viewsCount: 78,
      },
    },
    {
      user: {
        name: "Rafael Souza Martins",
        email: "rafael.comunidade@email.com",
        phone: "21994567804",
        loja: null,
        cim: null,
        isVerifiedBrother: false,
      },
      resume: {
        fullName: "Rafael Souza Martins",
        affiliation: ResumeAffiliation.COMUNIDADE,
        headline: "Executivo Comercial B2B | Inside Sales & Expansão de Contas",
        area: "Comercial & Vendas",
        summary:
          "Profissional da área comercial com 6 anos de atuação em vendas consultivas B2B, prospecção ativa, gestão de funil em CRM (HubSpot / Pipedrive) e fechamento de contratos recorrentes.",
        experiences:
          "• Executivo de Contas B2B — Conecta Telecom Corporativo (2021 - Atual): Superação de metas em 125% na carteira PME.\n• SDR / Closer — VendaMais Digital (2019 - 2021): Qualificação de leads inbound e outbound.",
        education:
          "• Tecnólogo em Gestão Comercial — IBMEC",
        city: "Rio de Janeiro",
        state: "RJ",
        phone: "21994567804",
        whatsapp: "21994567804",
        linkedin: "https://linkedin.com/in/rafael-souza-martins",
        pdfUrl: "/seed/curriculo-rafael.pdf",
        skills: ["Vendas B2B", "CRM", "Inside Sales", "Prospecção", "Negociação", "WhatsApp Sales"],
        isPublic: true,
        lgpdConsentAt: now,
        viewsCount: 49,
      },
    },
  ];

  const createdResumes: string[] = [];
  for (const item of resumesSeed) {
    const u = await prisma.user.create({
      data: {
        ...item.user,
        passwordHash,
        role: UserRole.CANDIDATO,
      },
    });
    const r = await prisma.resume.create({
      data: {
        ...item.resume,
        userId: u.id,
      },
    });
    createdResumes.push(r.id);
  }

  // 8. Vagas de Emprego Gratuitas
  const job1 = await prisma.job.create({
    data: {
      businessId: createdBusinesses["hiram-tech-software-automacao"].id,
      title: "Desenvolvedor(a) Full-Stack Next.js / TypeScript",
      description:
        "Buscamos profissional apaixonado por tecnologia para atuar no desenvolvimento de plataformas SaaS, painéis analíticos e integrações com APIs de WhatsApp e pagamentos.",
      requirements:
        "• Experiência sólida com React, Next.js e TypeScript\n• Conhecimento em PostgreSQL / Prisma ORM\n• Boa comunicação e organização para trabalho remoto",
      area: "Tecnologia & Desenvolvimento",
      city: "Curitiba",
      state: "PR",
      workModel: WorkModel.REMOTO,
      contractType: ContractType.PJ,
      salaryRange: "R$ 7.500,00 a R$ 10.500,00",
      contactWhatsapp: "41996118899",
      contactEmail: "vagas@hiramtech.com.br",
      active: true,
      viewsCount: 142,
    },
  });

  const job2 = await prisma.job.create({
    data: {
      businessId: createdBusinesses["vale-contabilidade-bpo"].id,
      title: "Analista de BPO Financeiro & Controladoria",
      description:
        "Atuação direta no atendimento consultivo de carteira de empresas clientes, conciliação financeira, emissão de relatórios gerenciais e reuniões mensais de indicadores.",
      requirements:
        "• Formação completa ou cursando Ciências Contábeis / Administração\n• Domínio de Excel e desejável Power BI\n• Experiência prévia em rotinas financeiras ou escritório contábil",
      area: "Finanças & Contabilidade",
      city: "Belo Horizonte",
      state: "MG",
      workModel: WorkModel.HIBRIDO,
      contractType: ContractType.CLT,
      salaryRange: "R$ 4.200,00 + Benefícios",
      contactWhatsapp: "31997445566",
      contactEmail: "rh@valecontabil.com.br",
      active: true,
      viewsCount: 98,
    },
  });

  await prisma.job.create({
    data: {
      businessId: createdBusinesses["monteiro-associados-advocacia"].id,
      title: "Estágio em Direito Empresarial e Tributário",
      description:
        "Oportunidade de aprendizado prático em elaboração de peças, pesquisas jurisprudenciais, acompanhamento contratual e rotinas societárias sob supervisão direta dos sócios.",
      requirements:
        "• Cursando Direito a partir do 5º semestre\n• Excelente redação jurídica e proatividade\n• Disponibilidade de 6h diárias",
      area: "Jurídico",
      city: "São Paulo",
      state: "SP",
      workModel: WorkModel.PRESENCIAL,
      contractType: ContractType.ESTAGIO,
      salaryRange: "Bolsa R$ 2.100,00 + Auxílio Transporte",
      contactWhatsapp: "11988112233",
      contactEmail: "talentos@monteiroadvocacia.com.br",
      active: true,
      viewsCount: 87,
    },
  });

  await prisma.job.create({
    data: {
      businessId: createdBusinesses["odontopremium-implantes-estetica"].id,
      title: "Consultor(a) de Atendimento e Relacionamento (CRC)",
      description:
        "Recepção humanizada de pacientes, gestão de agenda via CRM/WhatsApp, apresentação de planos odontológicos e pós-atendimento.",
      requirements:
        "• Ensino médio completo ou superior em andamento\n• Experiência com atendimento ao público e vendas pelo WhatsApp",
      area: "Comercial & Atendimento",
      city: "Rio de Janeiro",
      state: "RJ",
      workModel: WorkModel.PRESENCIAL,
      contractType: ContractType.CLT,
      salaryRange: "R$ 2.800,00 + Comissões",
      contactWhatsapp: "21995223344",
      contactEmail: "selecao@odontopremium.com.br",
      active: true,
      viewsCount: 73,
    },
  });

  // 9. Candidaturas iniciais de exemplo
  await prisma.jobApplication.create({
    data: {
      jobId: job1.id,
      resumeId: createdResumes[1], // Lucas (DeMolay)
      message: "Olá! Tenho experiência direta com Next.js, TypeScript e PostgreSQL e adoraria contribuir com os projetos da Hiram Tech.",
      status: ApplicationStatus.EM_ANALISE,
    },
  });

  await prisma.jobApplication.create({
    data: {
      jobId: job2.id,
      resumeId: createdResumes[2], // Mariana (FDJ)
      message: "Prezados, atuo com controladoria, DRE e Power BI em Belo Horizonte e tenho grande interesse na oportunidade híbrida.",
      status: ApplicationStatus.ENVIADO,
    },
  });

  console.log("Seed concluído com sucesso!");
}

main()
  .catch((e) => {
    console.error("Erro no seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
