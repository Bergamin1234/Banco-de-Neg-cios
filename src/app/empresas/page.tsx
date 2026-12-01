import Link from "next/link";
import { Building2, Search, X } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { syncExpiredLifecycle } from "@/lib/subscription-lifecycle";
import { FALLBACK_BUSINESSES, FALLBACK_CATEGORIES, hasDatabaseUrl } from "@/lib/demo-fallback";
import { BannerPosition, BannerStatus, BusinessStatus, Prisma } from "@prisma/client";
import { BusinessCard } from "@/components/business-card";
import { PromoBannerSlot } from "@/components/promo-banner-carousel";
import { PageBreadcrumb } from "@/components/layout/breadcrumb";
import { Button } from "@/components/ui/button";
import { BRAZILIAN_STATES } from "@/lib/constants";

export const metadata = {
  title: "Diretório de Empresas e Serviços",
  description:
    "Encontre empresas, escritórios e profissionais liberais por categoria, cidade e estado com contato direto no WhatsApp e Instagram.",
};

export const dynamic = "force-dynamic";

export default async function EmpresasPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; categoria?: string; cidade?: string; uf?: string }>;
}) {
  const dbReady = hasDatabaseUrl();
  if (dbReady) {
    await syncExpiredLifecycle().catch(() => {});
  }
  const params = await searchParams;
  const q = params.q?.trim() || "";
  const categoriaSlug = params.categoria?.trim() || "";
  const cidade = params.cidade?.trim() || "";
  const uf = params.uf?.trim().toUpperCase() || "";

  const categories = dbReady
    ? await prisma.category.findMany({
        orderBy: { sortOrder: "asc" },
      })
    : FALLBACK_CATEGORIES;

  const selectedCategory = categoriaSlug
    ? categories.find((c) => c.slug === categoriaSlug)
    : undefined;

  const where: Prisma.BusinessWhereInput = {
    status: BusinessStatus.ATIVO,
    ...(selectedCategory ? { categoryId: selectedCategory.id } : {}),
    ...(uf ? { state: uf } : {}),
    ...(cidade ? { city: { contains: cidade, mode: "insensitive" } } : {}),
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" } },
            { headline: { contains: q, mode: "insensitive" } },
            { description: { contains: q, mode: "insensitive" } },
            { servicesText: { contains: q, mode: "insensitive" } },
            { city: { contains: q, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const now = new Date();
  const [businesses, categoryBanner] = dbReady
    ? await Promise.all([
        prisma.business.findMany({
          where,
          orderBy: [{ featured: "desc" }, { viewsCount: "desc" }, { createdAt: "desc" }],
          include: {
            category: { select: { name: true, slug: true } },
            user: { select: { isVerifiedBrother: true, loja: true } },
          },
        }),
        selectedCategory
          ? prisma.promoBanner.findFirst({
              where: {
                position: BannerPosition.DESTAQUE_CATEGORIA,
                categoryId: selectedCategory.id,
                status: BannerStatus.ATIVO,
                startDate: { lte: now },
                endDate: { gte: now },
              },
              orderBy: { createdAt: "desc" },
            })
          : Promise.resolve(null),
      ])
    : [
        FALLBACK_BUSINESSES.filter((b) => {
          if (selectedCategory && b.categoryId !== selectedCategory.id) return false;
          if (uf && b.state !== uf) return false;
          if (cidade && !b.city.toLowerCase().includes(cidade.toLowerCase())) return false;
          if (q && !`${b.name} ${b.description} ${b.city}`.toLowerCase().includes(q.toLowerCase())) return false;
          return true;
        }),
        null,
      ];

  const hasFilters = Boolean(q || categoriaSlug || cidade || uf);

  return (
    <div>
      <PageBreadcrumb items={[{ label: "Diretório de Empresas" }]} />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 section-heading">
          <div>
            <h1 className="text-2xl font-bold text-[#0F2544]">
              Diretório de Empresas e Serviços
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              {businesses.length}{" "}
              {businesses.length === 1 ? "registro encontrado" : "registros encontrados"}
              {selectedCategory ? ` em ${selectedCategory.name}` : ""}
            </p>
          </div>
          <Button asChild variant="gold">
            <Link href="/cadastro?tipo=EMPRESA">Anunciar Minha Empresa (R$ 20,00/mês)</Link>
          </Button>
        </div>

        {/* Filtros combinados */}
        <form
          action="/empresas"
          method="GET"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 rounded-[4px] border border-slate-300 bg-white p-4"
        >
          <div className="lg:col-span-4 relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              name="q"
              defaultValue={q}
              placeholder="Empresa, produto ou serviço..."
              className="h-10 w-full rounded-[4px] border border-slate-400 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F2544]"
            />
          </div>

          <div className="lg:col-span-3">
            <select
              name="categoria"
              defaultValue={categoriaSlug}
              className="h-10 w-full rounded-[4px] border border-slate-400 bg-white px-3 text-sm"
            >
              <option value="">Todas as Categorias</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <input
              type="text"
              name="cidade"
              defaultValue={cidade}
              placeholder="Cidade"
              className="h-10 w-full rounded-[4px] border border-slate-400 px-3 text-sm"
            />
          </div>

          <div className="lg:col-span-1">
            <select
              name="uf"
              defaultValue={uf}
              className="h-10 w-full rounded-[4px] border border-slate-400 bg-white px-2 text-sm"
            >
              <option value="">UF</option>
              {BRAZILIAN_STATES.map((stateCode) => (
                <option key={stateCode} value={stateCode}>
                  {stateCode}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2 flex gap-2">
            <Button type="submit" className="flex-1">
              Pesquisar
            </Button>
            {hasFilters && (
              <Button asChild variant="outline" size="icon" title="Limpar filtros">
                <Link href="/empresas">
                  <X className="h-4 w-4" />
                </Link>
              </Button>
            )}
          </div>
        </form>

        {/* Banner DESTAQUE_CATEGORIA caso exista para a categoria selecionada */}
        {categoryBanner && (
          <PromoBannerSlot
            banner={categoryBanner}
            label={`Destaque em ${selectedCategory?.name}`}
          />
        )}

        {/* Resultados */}
        {businesses.length === 0 ? (
          <div className="rounded-[4px] border border-slate-300 border-l-4 border-l-[#0F2544] bg-white p-10 text-center space-y-3">
            <Building2 className="h-9 w-9 text-slate-400 mx-auto" />
            <h2 className="text-base font-bold text-[#0F2544]">
              Nenhuma empresa encontrada para os critérios informados
            </h2>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Ajuste os filtros de pesquisa ou cadastre sua empresa no diretório oficial.
            </p>
            <Button asChild variant="outline" size="sm">
              <Link href="/empresas">Limpar Filtros</Link>
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {businesses.map((b) => (
              <BusinessCard key={b.id} business={b} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
