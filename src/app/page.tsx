import Link from "next/link";
import {
  ArrowRight,
  BriefcaseBusiness,
  Check,
  FileUser,
  Megaphone,
  Search,
  ShieldCheck,
  Sparkles,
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

  return (
    <div className="space-y-16 pb-20">
      {/* 1. Carrossel de Banners Promocionais no Topo */}
      <HeroBannerCarousel banners={heroBanners} />

      {/* 2. Hero Institucional + Barra de Busca Unificada */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-2">
        <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-10 shadow-xs">
          <div className="max-w-3xl space-y-3 mb-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#0F2544]/8 px-3.5 py-1 text-xs font-semibold text-[#0F2544]">
              <ShieldCheck className="h-4 w-4 text-[#C9A227]" />
              <span>Confiança, Fraternidade e Fomento Empresarial</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-[#0F2544] tracking-tight">
              Encontre empresas de Irmãos, contrate serviços de confiança e conecte talentos
            </h1>
            <p className="text-sm sm:text-base text-slate-600">
              Busque negócios verificados em todo o Brasil com contato imediato no WhatsApp e Instagram.
            </p>
          </div>

          <form
            action="/empresas"
            method="GET"
            className="grid grid-cols-1 sm:grid-cols-12 gap-3 bg-slate-50 p-3 rounded-2xl border border-slate-200"
          >
            <div className="sm:col-span-6 relative">
              <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                name="q"
                placeholder="Buscar empresa, produto, serviço ou cidade..."
                className="h-11 w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0F2544]"
              />
            </div>

            <div className="sm:col-span-4">
              <select
                name="categoria"
                defaultValue=""
                className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0F2544]"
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
              <Button type="submit" size="lg" className="w-full h-11 rounded-xl">
                Buscar
              </Button>
            </div>
          </form>
        </div>
      </section>

      {/* 3. Grid de Categorias Populares */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#0F2544]">
              Categorias em Destaque
            </h2>
            <p className="text-sm text-slate-600">
              Explore empresas e profissionais liberais por segmento de atuação
            </p>
          </div>
          <Link
            href="/empresas"
            className="hidden sm:inline-flex items-center gap-1 text-sm font-semibold text-[#0F2544] hover:underline"
          >
            Ver todas <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/empresas?categoria=${cat.slug}`}
              className="group flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-4 text-center transition-all hover:border-[#C9A227] hover:shadow-sm"
            >
              <div className="mb-2.5 flex h-11 w-11 items-center justify-center rounded-xl bg-[#0F2544]/6 text-[#0F2544] group-hover:bg-[#0F2544] group-hover:text-[#C9A227] transition-colors">
                <CategoryIcon name={cat.icon} className="h-5 w-5" />
              </div>
              <span className="text-xs font-semibold text-slate-800 line-clamp-2 leading-snug">
                {cat.name}
              </span>
              <span className="mt-1 text-[11px] text-slate-400">
                {cat._count.businesses} {cat._count.businesses === 1 ? "empresa" : "empresas"}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. Vitrine de Empresas em Destaque */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#0F2544]">
              Empresas em Destaque
            </h2>
            <p className="text-sm text-slate-600">
              Conecte-se diretamente pelo WhatsApp ou siga no Instagram
            </p>
          </div>
          <Button asChild variant="outline">
            <Link href="/empresas">
              Explorar Diretório Completo
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        {featuredBusinesses.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center space-y-3">
            <h3 className="text-lg font-bold text-[#0F2544]">
              Espaço pronto para as primeiras empresas da rede
            </h3>
            <p className="text-sm text-slate-500 max-w-lg mx-auto">
              Cadastre sua empresa para aparecer em destaque no diretório com botões diretos para WhatsApp e Instagram.
            </p>
            <Button asChild variant="gold">
              <Link href="/cadastro?tipo=EMPRESA">Anunciar Minha Empresa Agora</Link>
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {featuredBusinesses.map((business) => (
              <BusinessCard key={business.id} business={business} />
            ))}
          </div>
        )}
      </section>

      {/* 5. Banner Promocional Intermediário (MEIO_PAGINA) */}
      {midBanner && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <PromoBannerSlot banner={midBanner} label="Parceiro em Destaque" />
        </section>
      )}

      {/* 6. Banco de Currículos e Vagas — 100% Gratuito */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-10 shadow-xs space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <Badge variant="success" className="text-xs px-3 py-1">
                100% Gratuito • Compromisso Social & Fraterno
              </Badge>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F2544]">
                Banco de Currículos e Vagas de Emprego
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Apoiamos a empregabilidade e o crescimento profissional de{" "}
                <strong>Maçons, Ordem DeMolay, Filhas de Jó (FDJ) e Comunidade em Geral</strong>.
                Cadastre seu currículo com upload de PDF gratuitamente ou publique vagas sem custo.
              </p>

              <div className="flex flex-wrap gap-2 pt-1">
                {Object.entries(AFFILIATION_CONFIG).map(([key, cfg]) => (
                  <Badge key={key} variant={cfg.badgeVariant} className="px-3 py-1">
                    {cfg.label}
                  </Badge>
                ))}
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <Button asChild variant="default" size="lg">
                  <Link href="/cadastro?tipo=CANDIDATO">
                    <FileUser className="h-4 w-4" />
                    Cadastrar Meu Currículo Grátis
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <Link href="/vagas">
                    <BriefcaseBusiness className="h-4 w-4" />
                    Ver Vagas Abertas ({latestJobs.length}+)
                  </Link>
                </Button>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-3">
              <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500">
                <span>Vagas Recentes</span>
                <span>{totalPublicResumes} currículos ativos</span>
              </div>

              <div className="space-y-2.5">
                {latestJobs.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
                    Nenhuma vaga publicada ainda. Empresas cadastradas podem divulgar oportunidades gratuitamente.
                  </div>
                ) : (
                  latestJobs.map((job) => (
                    <Link
                      key={job.id}
                      href={`/vagas/${job.id}`}
                      className="block rounded-xl border border-slate-200 p-4 hover:border-[#0F2544] hover:bg-slate-50/70 transition-all"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="font-semibold text-sm text-[#0F2544]">{job.title}</div>
                        <Badge variant="outline" className="text-[11px] shrink-0">
                          {WORK_MODEL_LABELS[job.workModel]}
                        </Badge>
                      </div>
                      <div className="mt-1 flex items-center justify-between text-xs text-slate-500">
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

      {/* 7. Seção Anuncie sua Empresa (R$ 20/mês, R$ 200/ano e Banners Extras) */}
      <section id="planos" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8 scroll-mt-24">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#C9A227]/15 px-3 py-1 text-xs font-bold text-[#8A6D14]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>ANUNCIE SUA EMPRESA NO BANCO DE NEGÓCIOS</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F2544]">
            Investimento acessível para fortalecer seus negócios
          </h2>
          <p className="text-sm sm:text-base text-slate-600">
            Divulgue seus produtos e serviços para toda a rede, gere artes automáticas para Instagram/WhatsApp e contrate banners extras quando desejar.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {plans.map((plan) => {
            const isYearly = plan.interval === "YEARLY";
            return (
              <Card
                key={plan.id}
                className={`flex flex-col justify-between ${
                  isYearly
                    ? "border-2 border-[#C9A227] shadow-md relative"
                    : "border-slate-200"
                }`}
              >
                {isYearly && (
                  <div className="bg-[#C9A227] text-[#0F2544] text-center text-xs font-extrabold uppercase tracking-wider py-1.5 rounded-t-lg">
                    Mais Escolhido • 2 Meses Grátis (Economize R$ 40,00)
                  </div>
                )}
                <CardHeader>
                  <CardTitle className="text-xl">{plan.name}</CardTitle>
                  <CardDescription>{plan.description}</CardDescription>
                  <div className="pt-3 flex items-baseline gap-1">
                    <span className="text-4xl font-extrabold text-[#0F2544]">
                      {formatCentsBRL(plan.priceCents)}
                    </span>
                    <span className="text-sm text-slate-500 font-medium">
                      /{isYearly ? "ano" : "mês"}
                    </span>
                  </div>
                </CardHeader>

                <CardContent className="space-y-2.5">
                  {plan.features.map((feat) => (
                    <div key={feat} className="flex items-start gap-2 text-sm text-slate-700">
                      <Check className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </CardContent>

                <CardFooter className="pt-4">
                  <Button
                    asChild
                    variant={isYearly ? "gold" : "default"}
                    size="lg"
                    className="w-full"
                  >
                    <Link href="/cadastro?tipo=EMPRESA">
                      Quero Anunciar Agora
                    </Link>
                  </Button>
                </CardFooter>
              </Card>
            );
          })}

          {/* Card de Mídia Extra — Banners Promocionais */}
          <Card className="flex flex-col justify-between bg-[#0F2544] text-white border-[#193B68]">
            <CardHeader>
              <div className="flex items-center gap-2 text-[#DFBE4B] text-xs font-bold uppercase tracking-wider">
                <Megaphone className="h-4 w-4" />
                <span>Mídia Promocional Extra</span>
              </div>
              <CardTitle className="text-xl text-white pt-1">
                Banners em Destaque
              </CardTitle>
              <CardDescription className="text-slate-300">
                Multiplique seus cliques no WhatsApp e Instagram com espaços nobres de alta visibilidade e métricas de CTR em tempo real.
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-3">
              {bannerFormats.map((fmt) => (
                <div
                  key={fmt.id}
                  className="rounded-xl border border-white/15 bg-white/5 p-3 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="text-sm font-semibold text-white">{fmt.name}</div>
                    <div className="text-[11px] text-slate-300">{fmt.dimensionsLabel}</div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-sm font-bold text-[#DFBE4B]">
                      {formatCentsBRL(fmt.priceCents)}
                    </div>
                    <div className="text-[10px] text-slate-300">por mês</div>
                  </div>
                </div>
              ))}
            </CardContent>

            <CardFooter className="pt-4">
              <Button asChild variant="gold" size="lg" className="w-full">
                <Link href="/painel/empresa">Contratar Espaço de Banner</Link>
              </Button>
            </CardFooter>
          </Card>
        </div>
      </section>
    </div>
  );
}
