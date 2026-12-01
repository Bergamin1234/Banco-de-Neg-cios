import Link from "next/link";
import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  Check,
  FileUser,
  Megaphone,
  Search,
  MapPin,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { syncExpiredLifecycle } from "@/lib/subscription-lifecycle";
import {
  FALLBACK_BANNER_FORMATS,
  FALLBACK_BUSINESSES,
  FALLBACK_CATEGORIES,
  FALLBACK_HERO_BANNERS,
  FALLBACK_JOBS,
  FALLBACK_MID_BANNER,
  FALLBACK_PLANS,
  hasDatabaseUrl,
} from "@/lib/demo-fallback";
import { BannerPosition, BannerStatus, BusinessStatus } from "@prisma/client";
import { HeroBannerCarousel, PromoBannerSlot } from "@/components/promo-banner-carousel";
import { BusinessCard } from "@/components/business-card";
import { CategoryIcon } from "@/components/category-icon";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { AFFILIATION_CONFIG, WORK_MODEL_LABELS } from "@/lib/constants";
import { formatCentsBRL } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const dbReady = hasDatabaseUrl();
  if (dbReady) {
    await syncExpiredLifecycle().catch(() => {});
  }
  const now = new Date();

  const [
    heroBanners,
    midBanner,
    categories,
    featuredBusinesses,
    latestJobs,
    plans,
    bannerFormats,
    totalPublicResumes,
  ] = dbReady
    ? await Promise.all([
        prisma.promoBanner.findMany({
          where: {
            position: BannerPosition.HERO_CAROUSEL,
            status: BannerStatus.ATIVO,
            startDate: { lte: now },
            endDate: { gte: now },
          },
          orderBy: { createdAt: "desc" },
        }),
        prisma.promoBanner.findFirst({
          where: {
            position: BannerPosition.MEIO_PAGINA,
            status: BannerStatus.ATIVO,
            startDate: { lte: now },
            endDate: { gte: now },
          },
          orderBy: { createdAt: "desc" },
        }),
        prisma.category.findMany({
          orderBy: { sortOrder: "asc" },
          include: {
            _count: {
              select: {
                businesses: { where: { status: BusinessStatus.ATIVO } },
              },
            },
          },
        }),
        prisma.business.findMany({
          where: { status: BusinessStatus.ATIVO },
          orderBy: [{ featured: "desc" }, { viewsCount: "desc" }],
          take: 6,
          include: {
            category: { select: { name: true, slug: true } },
            user: { select: { isVerifiedBrother: true, loja: true } },
          },
        }),
        prisma.job.findMany({
          where: { active: true, business: { status: BusinessStatus.ATIVO } },
          orderBy: { createdAt: "desc" },
          take: 4,
          include: {
            business: { select: { name: true, slug: true } },
          },
        }),
        prisma.subscriptionPlan.findMany({
          where: { active: true },
          orderBy: { priceCents: "asc" },
        }),
        prisma.bannerFormatConfig.findMany({
          where: { active: true },
          orderBy: { priceCents: "desc" },
        }),
        prisma.resume.count({
          where: { isPublic: true },
        }),
      ])
    : [
        FALLBACK_HERO_BANNERS,
        FALLBACK_MID_BANNER,
        FALLBACK_CATEGORIES,
        FALLBACK_BUSINESSES,
        FALLBACK_JOBS,
        FALLBACK_PLANS,
        FALLBACK_BANNER_FORMATS,
        0,
      ];

  const quickServices = [
    {
      href: "/empresas",
      title: "Consultar Empresas",
      description: "Pesquise fornecedores, escritórios e prestadores de serviço por cidade e segmento.",
      icon: Building2,
    },
    {
      href: "/vagas",
      title: "Vagas de Emprego",
      description: "Acesse oportunidades abertas com candidatura gratuita pela plataforma ou WhatsApp.",
      icon: BriefcaseBusiness,
    },
    {
      href: "/cadastro?tipo=CANDIDATO",
      title: "Cadastrar Currículo",
      description: "Serviço 100% gratuito para Maçons, DeMolays, Filhas de Jó e Comunidade.",
      icon: FileUser,
    },
    {
      href: "/cadastro?tipo=EMPRESA",
      title: "Anunciar Empresa",
      description: "Divulgue seus produtos e serviços no diretório oficial a partir de R$ 20,00/mês.",
      icon: Megaphone,
    },
  ];

  return (
    <div className="pb-16 space-y-12">
      {/* 1. Faixa Institucional de Pesquisa (Padrão Portal de Serviços Gov.br) */}
      <section className="bg-[#0F2544] text-white border-b-4 border-[#C9A227]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-6">
          <div className="max-w-3xl space-y-2">
            <p className="text-xs font-bold uppercase tracking-widest text-[#DFBE4B]">
              Portal Oficial de Negócios e Empregabilidade
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              O que você procura no Banco de Negócios?
            </h1>
            <p className="text-sm text-slate-200 leading-relaxed">
              Consulte empresas e profissionais verificados, divulgue seus serviços ou acesse gratuitamente o banco de currículos e vagas.
            </p>
          </div>

          <form
            action="/empresas"
            method="GET"
            className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 bg-white p-2.5 rounded-[4px] border border-slate-300"
          >
            <div className="sm:col-span-6 relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
              <input
                type="text"
                name="q"
                placeholder="Digite o nome da empresa, produto, serviço ou cidade..."
                className="h-10 w-full rounded-[4px] border border-slate-300 bg-white pl-9 pr-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0F2544]"
              />
            </div>

            <div className="sm:col-span-4">
              <select
                name="categoria"
                defaultValue=""
                className="h-10 w-full rounded-[4px] border border-slate-300 bg-white px-3 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0F2544]"
              >
                <option value="">Todas as Categorias</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <Button type="submit" variant="gold" className="w-full h-10">
                Pesquisar
              </Button>
            </div>
          </form>

          {/* Acesso Rápido por Serviço */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
            {quickServices.map((srv) => {
              const Icon = srv.icon;
              return (
                <Link
                  key={srv.title}
                  href={srv.href}
                  className="group flex flex-col justify-between rounded-[4px] bg-white text-slate-900 p-4 border-t-4 border-[#C9A227] hover:bg-[#F8FAFC] transition-colors"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Icon className="h-5 w-5 text-[#0F2544]" />
                      <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-[#0F2544] transition-colors" />
                    </div>
                    <h2 className="text-sm font-bold text-[#0F2544]">{srv.title}</h2>
                    <p className="text-xs text-slate-600 leading-relaxed">{srv.description}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. Carrossel de Banners Promocionais (se houver ativos) */}
      <HeroBannerCarousel banners={heroBanners} />

      {/* 3. Segmentos e Categorias */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 section-heading">
          <div>
            <h2 className="text-xl font-bold text-[#0F2544]">
              Navegue por Segmento de Atuação
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              Selecione uma categoria para listar empresas e profissionais disponíveis
            </p>
          </div>
          <Link
            href="/empresas"
            className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#0F2544] hover:underline"
          >
            Ver diretório completo <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 gap-3">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/empresas?categoria=${cat.slug}`}
              className="group flex items-center gap-3 rounded-[4px] border border-slate-300 bg-white p-3.5 hover:border-[#0F2544] hover:bg-[#F8FAFC] transition-colors"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] bg-[#EEF2F6] text-[#0F2544] border border-slate-200 group-hover:bg-[#0F2544] group-hover:text-[#C9A227] transition-colors">
                <CategoryIcon name={cat.icon} className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold text-[#0F2544] truncate">{cat.name}</div>
                <div className="text-xs text-slate-500">
                  {cat._count.businesses}{" "}
                  {cat._count.businesses === 1 ? "registro ativo" : "registros ativos"}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. Empresas em Destaque */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 section-heading">
          <div>
            <h2 className="text-xl font-bold text-[#0F2544]">
              Empresas e Serviços Cadastrados
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              Contato direto via WhatsApp e Instagram com anunciantes ativos
            </p>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href="/empresas">
              Consultar Todos
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        {featuredBusinesses.length === 0 ? (
          <div className="rounded-[4px] border border-slate-300 bg-white p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-l-4 border-l-[#0F2544]">
            <div className="space-y-1">
              <h3 className="text-base font-bold text-[#0F2544]">
                Diretório pronto para novos cadastros empresariais
              </h3>
              <p className="text-sm text-slate-600">
                Cadastre sua empresa para disponibilizar seus dados comerciais, produtos, serviços e canais de atendimento.
              </p>
            </div>
            <Button asChild variant="default" className="shrink-0">
              <Link href="/cadastro?tipo=EMPRESA">Cadastrar Empresa</Link>
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {featuredBusinesses.map((business) => (
              <BusinessCard key={business.id} business={business} />
            ))}
          </div>
        )}
      </section>

      {/* 5. Banner Promocional Intermediário */}
      {midBanner && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <PromoBannerSlot banner={midBanner} label="Espaço Promocional" />
        </section>
      )}

      {/* 6. Banco de Currículos e Vagas — 100% Gratuito */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-[4px] border border-slate-300 border-t-4 border-t-[#0F2544] bg-white p-6 sm:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-4">
              <Badge variant="success">Serviço Público & Fraterno • 100% Gratuito</Badge>
              <h2 className="text-xl sm:text-2xl font-bold text-[#0F2544]">
                Banco de Currículos e Mural de Vagas
              </h2>
              <p className="text-sm text-slate-700 leading-relaxed">
                Espaço destinado ao fomento profissional de{" "}
                <strong>Maçons, Ordem DeMolay, Filhas de Jó (FDJ) e Comunidade em Geral</strong>.
                O cadastro de currículos com anexo em PDF e a publicação de vagas são totalmente gratuitos e seguem rigorosamente a LGPD.
              </p>

              <div className="flex flex-wrap gap-2 pt-1">
                {Object.entries(AFFILIATION_CONFIG).map(([key, cfg]) => (
                  <Badge key={key} variant={cfg.badgeVariant}>
                    {cfg.label}
                  </Badge>
                ))}
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <Button asChild variant="default">
                  <Link href="/cadastro?tipo=CANDIDATO">
                    <FileUser className="h-4 w-4 text-[#C9A227]" />
                    Cadastrar Currículo Gratuito
                  </Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href="/vagas">
                    <BriefcaseBusiness className="h-4 w-4" />
                    Consultar Vagas ({latestJobs.length})
                  </Link>
                </Button>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-3 border-t lg:border-t-0 lg:border-l border-slate-200 pt-5 lg:pt-0 lg:pl-6">
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#0F2544] pb-2 border-b border-slate-200">
                <span>Últimas Vagas Publicadas</span>
                <span className="text-slate-500 font-semibold">
                  {totalPublicResumes} currículos ativos
                </span>
              </div>

              <div className="divide-y divide-slate-200 border border-slate-200 rounded-[4px]">
                {latestJobs.length === 0 ? (
                  <div className="p-5 text-xs text-slate-600 bg-[#F8FAFC]">
                    Nenhuma vaga aberta no momento. Empresas cadastradas podem publicar oportunidades gratuitamente no Painel do Anunciante.
                  </div>
                ) : (
                  latestJobs.map((job) => (
                    <Link
                      key={job.id}
                      href={`/vagas/${job.id}`}
                      className="block p-3.5 hover:bg-[#F4F6F9] transition-colors"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="font-bold text-sm text-[#0F2544]">{job.title}</div>
                        <Badge variant="secondary" className="shrink-0">
                          {WORK_MODEL_LABELS[job.workModel]}
                        </Badge>
                      </div>
                      <div className="mt-1 flex items-center justify-between text-xs text-slate-600">
                        <span>{job.business.name}</span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {job.city}/{job.state}
                        </span>
                      </div>
                    </Link>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Tabela de Planos e Banners Extras */}
      <section id="planos" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6 scroll-mt-24">
        <div className="section-heading">
          <h2 className="text-xl font-bold text-[#0F2544]">
            Planos de Assinatura Empresarial e Espaços de Banner
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            Valores transparentes para divulgação institucional da sua empresa e contratação opcional de mídia em destaque
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
          {plans.map((plan) => {
            const isYearly = plan.interval === "YEARLY";
            return (
              <Card
                key={plan.id}
                className={`flex flex-col justify-between ${
                  isYearly ? "border-t-4 border-t-[#C9A227]" : "border-t-4 border-t-[#0F2544]"
                }`}
              >
                <CardHeader className="bg-[#F8FAFC]">
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle className="text-lg">{plan.name}</CardTitle>
                    {isYearly && <Badge variant="gold">Economia de R$ 40,00</Badge>}
                  </div>
                  <CardDescription>{plan.description}</CardDescription>
                  <div className="pt-2 flex items-baseline gap-1">
                    <span className="text-3xl font-bold text-[#0F2544]">
                      {formatCentsBRL(plan.priceCents)}
                    </span>
                    <span className="text-xs font-semibold uppercase text-slate-500">
                      / {isYearly ? "ano" : "mês"}
                    </span>
                  </div>
                </CardHeader>

                <CardContent className="space-y-2.5 flex-1">
                  {plan.features.map((feat) => (
                    <div key={feat} className="flex items-start gap-2 text-sm text-slate-700">
                      <Check className="h-4 w-4 text-[#0F2544] shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </CardContent>

                <CardFooter className="border-t border-slate-200 pt-4">
                  <Button
                    asChild
                    variant={isYearly ? "gold" : "default"}
                    className="w-full"
                  >
                    <Link href="/cadastro?tipo=EMPRESA">Contratar {plan.name}</Link>
                  </Button>
                </CardFooter>
              </Card>
            );
          })}

          {/* Quadro de Banners Promocionais */}
          <Card className="flex flex-col justify-between border-t-4 border-t-[#0F2544] bg-white">
            <CardHeader className="bg-[#0F2544] text-white border-b-0">
              <div className="flex items-center gap-2 text-[#DFBE4B] text-[11px] font-bold uppercase tracking-wider">
                <Megaphone className="h-4 w-4" />
                <span>Mídia Opcional (Avulsa)</span>
              </div>
              <CardTitle className="text-lg text-white pt-0.5">
                Banners Promocionais
              </CardTitle>
              <CardDescription className="text-slate-300 text-xs">
                Contratação mensal separada com relatórios de impressões, cliques e CTR.
              </CardDescription>
            </CardHeader>

            <CardContent className="divide-y divide-slate-200 flex-1 py-2">
              {bannerFormats.map((fmt) => (
                <div key={fmt.id} className="py-3 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-bold text-[#0F2544]">{fmt.name}</div>
                    <div className="text-xs text-slate-500">{fmt.dimensionsLabel}</div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-sm font-bold text-[#0F2544]">
                      {formatCentsBRL(fmt.priceCents)}
                    </div>
                    <div className="text-[11px] text-slate-500">mensal</div>
                  </div>
                </div>
              ))}
            </CardContent>

            <CardFooter className="border-t border-slate-200 pt-4">
              <Button asChild variant="outline" className="w-full">
                <Link href="/painel/empresa">Solicitar Espaço de Banner</Link>
              </Button>
            </CardFooter>
          </Card>
        </div>
      </section>
    </div>
  );
}
