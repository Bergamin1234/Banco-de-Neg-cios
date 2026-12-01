import Link from "next/link";
import { BriefcaseBusiness, Building2, MapPin, Search, X } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { FALLBACK_JOBS, hasDatabaseUrl } from "@/lib/demo-fallback";
import { BusinessStatus, Prisma, WorkModel } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PageBreadcrumb } from "@/components/layout/breadcrumb";
import {
  BRAZILIAN_STATES,
  CAREER_AREAS,
  CONTRACT_TYPE_LABELS,
  WORK_MODEL_LABELS,
} from "@/lib/constants";
import { formatDateBR } from "@/lib/utils";

export const metadata = {
  title: "Mural de Vagas de Emprego Gratuitas",
  description:
    "Oportunidades de trabalho gratuitas divulgadas por empresas parceiras e Irmãos empreendedores em todo o Brasil.",
};

export const dynamic = "force-dynamic";

export default async function VagasPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    area?: string;
    cidade?: string;
    uf?: string;
    modalidade?: string;
  }>;
}) {
  const params = await searchParams;
  const q = params.q?.trim() || "";
  const area = params.area?.trim() || "";
  const cidade = params.cidade?.trim() || "";
  const uf = params.uf?.trim().toUpperCase() || "";
  const modalidade = params.modalidade?.trim() as WorkModel | undefined;

  const where: Prisma.JobWhereInput = {
    active: true,
    business: { status: BusinessStatus.ATIVO },
    ...(area ? { area } : {}),
    ...(uf ? { state: uf } : {}),
    ...(cidade ? { city: { contains: cidade, mode: "insensitive" } } : {}),
    ...(modalidade && ["PRESENCIAL", "HIBRIDO", "REMOTO"].includes(modalidade)
      ? { workModel: modalidade }
      : {}),
    ...(q
      ? {
          OR: [
            { title: { contains: q, mode: "insensitive" } },
            { description: { contains: q, mode: "insensitive" } },
            { requirements: { contains: q, mode: "insensitive" } },
            { business: { name: { contains: q, mode: "insensitive" } } },
          ],
        }
      : {}),
  };

  const jobs = hasDatabaseUrl()
    ? await prisma.job.findMany({
        where,
        orderBy: { createdAt: "desc" },
        include: {
          business: {
            select: { id: true, name: true, slug: true, logoUrl: true },
          },
        },
      })
    : FALLBACK_JOBS;

  const hasFilters = Boolean(q || area || cidade || uf || modalidade);

  return (
    <div>
      <PageBreadcrumb items={[{ label: "Vagas de Emprego" }]} />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 section-heading">
          <div>
            <Badge variant="success" className="mb-2">
              Serviço Gratuito
            </Badge>
            <h1 className="text-2xl font-bold text-[#0F2544]">
              Mural de Vagas de Emprego
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              {jobs.length} {jobs.length === 1 ? "oportunidade aberta" : "oportunidades abertas"} para Maçons, DeMolays, Filhas de Jó e Comunidade.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button asChild variant="gold" size="sm">
              <Link href="/painel/curriculo">Cadastrar Meu Currículo Grátis</Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link href="/painel/empresa">Publicar Vaga</Link>
            </Button>
          </div>
        </div>

        {/* Filtros */}
        <form
          action="/vagas"
          method="GET"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 rounded-[4px] border border-slate-300 bg-white p-4"
        >
          <div className="lg:col-span-3 relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              name="q"
              defaultValue={q}
              placeholder="Cargo, palavra-chave ou empresa..."
              className="h-10 w-full rounded-[4px] border border-slate-400 pl-9 pr-3 text-sm"
            />
          </div>

          <div className="lg:col-span-3">
            <select
              name="area"
              defaultValue={area}
              className="h-10 w-full rounded-[4px] border border-slate-400 bg-white px-3 text-sm"
            >
              <option value="">Todas as Áreas</option>
              {CAREER_AREAS.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              name="modalidade"
              defaultValue={modalidade || ""}
              className="h-10 w-full rounded-[4px] border border-slate-400 bg-white px-3 text-sm"
            >
              <option value="">Modalidade</option>
              {Object.entries(WORK_MODEL_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2 flex gap-2">
            <input
              type="text"
              name="cidade"
              defaultValue={cidade}
              placeholder="Cidade"
              className="h-10 w-full rounded-[4px] border border-slate-400 px-3 text-sm"
            />
            <select
              name="uf"
              defaultValue={uf}
              className="h-10 w-20 rounded-[4px] border border-slate-400 bg-white px-2 text-sm"
            >
              <option value="">UF</option>
              {BRAZILIAN_STATES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2 flex gap-2">
            <Button type="submit" className="flex-1">
              Pesquisar
            </Button>
            {hasFilters && (
              <Button asChild variant="outline" size="icon">
                <Link href="/vagas">
                  <X className="h-4 w-4" />
                </Link>
              </Button>
            )}
          </div>
        </form>

        {jobs.length === 0 ? (
          <div className="rounded-[4px] border border-slate-300 border-l-4 border-l-[#0F2544] bg-white p-10 text-center space-y-3">
            <BriefcaseBusiness className="h-9 w-9 text-slate-400 mx-auto" />
            <h2 className="text-base font-bold text-[#0F2544]">Nenhuma vaga encontrada</h2>
            <p className="text-sm text-slate-600">
              Ajuste os filtros ou cadastre seu currículo gratuitamente para ser encontrado pelas empresas.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {jobs.map((job) => (
              <Card key={job.id} className="border-t-2 border-t-[#0F2544] hover:border-[#0F2544] transition-colors">
                <CardContent className="p-5 flex flex-col justify-between h-full space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        {job.business.logoUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={job.business.logoUrl}
                            alt={job.business.name}
                            className="h-12 w-12 rounded-[4px] object-cover border border-slate-300 bg-[#0F2544]"
                          />
                        ) : (
                          <div className="flex h-12 w-12 items-center justify-center rounded-[4px] bg-[#0F2544] text-[#C9A227]">
                            <Building2 className="h-5 w-5" />
                          </div>
                        )}
                        <div>
                          <Link
                            href={`/vagas/${job.id}`}
                            className="font-bold text-base text-[#0F2544] hover:underline"
                          >
                            {job.title}
                          </Link>
                          <div className="text-xs text-slate-600">{job.business.name}</div>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      <Badge variant="secondary">{WORK_MODEL_LABELS[job.workModel]}</Badge>
                      <Badge variant="outline">{CONTRACT_TYPE_LABELS[job.contractType]}</Badge>
                      <Badge variant="outline">{job.area}</Badge>
                      {job.salaryRange && <Badge variant="gold">{job.salaryRange}</Badge>}
                    </div>

                    <p className="text-sm text-slate-700 line-clamp-2">{job.description}</p>
                  </div>

                  <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-2 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {job.city}/{job.state} • {formatDateBR(job.createdAt)}
                    </span>
                    <Button asChild size="sm">
                      <Link href={`/vagas/${job.id}`}>Ver Vaga →</Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
