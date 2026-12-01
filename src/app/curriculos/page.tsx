import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Download,
  ExternalLink,
  FileUser,
  MapPin,
  MessageCircle,
  Search,
  X,
} from "lucide-react";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Prisma, ResumeAffiliation } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PageBreadcrumb } from "@/components/layout/breadcrumb";
import { AFFILIATION_CONFIG, BRAZILIAN_STATES, CAREER_AREAS } from "@/lib/constants";
import { buildWhatsAppLink } from "@/lib/utils";

export const metadata = {
  title: "Banco de Currículos e Talentos",
  description:
    "Busque currículos por vínculo (Maçom, Ordem DeMolay, Filhas de Jó e Comunidade), área de atuação, cidade e habilidades.",
};

export const dynamic = "force-dynamic";

export default async function CurriculosPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    vinculo?: string;
    area?: string;
    cidade?: string;
    uf?: string;
  }>;
}) {
  const session = await auth();
  if (!session?.user) {
    redirect("/entrar?callbackUrl=/curriculos");
  }

  const params = await searchParams;
  const q = params.q?.trim() || "";
  const vinculo = params.vinculo?.trim() as ResumeAffiliation | undefined;
  const area = params.area?.trim() || "";
  const cidade = params.cidade?.trim() || "";
  const uf = params.uf?.trim().toUpperCase() || "";

  const validAffiliation =
    vinculo && ["MACOM", "DEMOLAY", "FDJ", "COMUNIDADE"].includes(vinculo)
      ? vinculo
      : undefined;

  const where: Prisma.ResumeWhereInput = {
    isPublic: true,
    ...(validAffiliation ? { affiliation: validAffiliation } : {}),
    ...(area ? { area } : {}),
    ...(uf ? { state: uf } : {}),
    ...(cidade ? { city: { contains: cidade, mode: "insensitive" } } : {}),
    ...(q
      ? {
          OR: [
            { fullName: { contains: q, mode: "insensitive" } },
            { headline: { contains: q, mode: "insensitive" } },
            { summary: { contains: q, mode: "insensitive" } },
            { experiences: { contains: q, mode: "insensitive" } },
            { skills: { hasSome: [q] } },
          ],
        }
      : {}),
  };

  const resumes = await prisma.resume.findMany({
    where,
    orderBy: { updatedAt: "desc" },
  });

  const hasFilters = Boolean(q || validAffiliation || area || cidade || uf);

  return (
    <div>
      <PageBreadcrumb items={[{ label: "Banco de Currículos" }]} />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 section-heading">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#0F2544]">
              Banco de Currículos & Talentos
            </h1>
            <p className="text-sm text-slate-600 mt-0.5">
              Consulte profissionais cadastrados filtrando por vínculo institucional, área e localização.
            </p>
          </div>

        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(AFFILIATION_CONFIG) as ResumeAffiliation[]).map((affKey) => {
            const cfg = AFFILIATION_CONFIG[affKey];
            const active = validAffiliation === affKey;
            return (
              <Link
                key={affKey}
                href={active ? "/curriculos" : `/curriculos?vinculo=${affKey}`}
              >
                <Badge
                  variant={cfg.badgeVariant}
                  className={`px-3 py-1.5 cursor-pointer ${
                    active ? "ring-2 ring-offset-2 ring-[#0F2544]" : "opacity-90 hover:opacity-100"
                  }`}
                >
                  {cfg.label}
                </Badge>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Barra de Filtros */}
      <form
        action="/curriculos"
        method="GET"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 rounded-[4px] border border-slate-200 bg-white p-4 shadow-xs"
      >
        <div className="lg:col-span-3 relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            name="q"
            defaultValue={q}
            placeholder="Cargo, habilidade ou palavra-chave..."
            className="h-10 w-full rounded-[4px] border border-slate-300 pl-9 pr-3 text-sm"
          />
        </div>

        <div className="lg:col-span-2">
          <select
            name="vinculo"
            defaultValue={validAffiliation || ""}
            className="h-10 w-full rounded-[4px] border border-slate-300 bg-white px-3 text-sm"
          >
            <option value="">Todos os Vínculos</option>
            {(Object.keys(AFFILIATION_CONFIG) as ResumeAffiliation[]).map((k) => (
              <option key={k} value={k}>
                {AFFILIATION_CONFIG[k].label}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-3">
          <select
            name="area"
            defaultValue={area}
            className="h-10 w-full rounded-[4px] border border-slate-300 bg-white px-3 text-sm"
          >
            <option value="">Todas as Áreas</option>
            {CAREER_AREAS.map((a) => (
              <option key={a} value={a}>
                {a}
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
            className="h-10 w-full rounded-[4px] border border-slate-300 px-3 text-sm"
          />
          <select
            name="uf"
            defaultValue={uf}
            className="h-10 w-20 rounded-[4px] border border-slate-300 bg-white px-2 text-sm"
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
            Buscar
          </Button>
          {hasFilters && (
            <Button asChild variant="outline" size="icon">
              <Link href="/curriculos">
                <X className="h-4 w-4" />
              </Link>
            </Button>
          )}
        </div>
      </form>

      {/* Listagem de Currículos */}
      {resumes.length === 0 ? (
        <div className="rounded-[4px] border border-dashed border-slate-300 bg-white p-12 text-center space-y-3">
          <FileUser className="h-10 w-10 text-slate-400 mx-auto" />
          <h2 className="text-lg font-bold text-[#0F2544]">
            Nenhum currículo público encontrado para esta combinação de filtros
          </h2>
          <Button asChild variant="outline">
            <Link href="/curriculos">Ver Todos os Currículos</Link>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {resumes.map((cv) => {
            const aff = AFFILIATION_CONFIG[cv.affiliation];
            const waUrl = buildWhatsAppLink(
              cv.whatsapp,
              `Olá ${cv.fullName}! Encontrei seu currículo no Banco de Negócios e gostaria de conversar sobre uma oportunidade profissional.`
            );

            return (
              <Card key={cv.id} className="flex flex-col justify-between">
                <CardContent className="p-6 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                      {cv.photoUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={cv.photoUrl}
                          alt={cv.fullName}
                          className="h-14 w-14 rounded-full object-cover border border-slate-200"
                        />
                      ) : (
                        <div
                          className="flex h-14 w-14 items-center justify-center rounded-full text-white font-bold text-lg shrink-0"
                          style={{ backgroundColor: aff.hexColor }}
                        >
                          {cv.fullName
                            .split(" ")
                            .slice(0, 2)
                            .map((w) => w[0])
                            .join("")}
                        </div>
                      )}
                      <div>
                        <h2 className="text-lg font-bold text-[#0F2544]">{cv.fullName}</h2>
                        <p className="text-sm font-medium text-slate-700">{cv.headline}</p>
                        <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5" />
                            {cv.city}/{cv.state}
                          </span>
                          <span>•</span>
                          <span>{cv.area}</span>
                        </div>
                      </div>
                    </div>

                    <Badge variant={aff.badgeVariant} className="shrink-0">
                      {aff.label}
                    </Badge>
                  </div>

                  <p className="text-sm text-slate-600 leading-relaxed">{cv.summary}</p>

                  {cv.experiences && (
                    <div className="rounded-[4px] bg-slate-50 p-3 text-xs text-slate-700 whitespace-pre-line">
                      <strong className="block text-[#0F2544] mb-1">Experiência Relevante:</strong>
                      {cv.experiences}
                    </div>
                  )}

                  {cv.skills.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {cv.skills.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2">
                    <Button asChild variant="whatsapp" size="sm">
                      <a href={waUrl} target="_blank" rel="noopener noreferrer">
                        <MessageCircle className="h-4 w-4" />
                        Chamar no WhatsApp
                      </a>
                    </Button>

                    {cv.pdfUrl && (
                      <Button asChild variant="default" size="sm">
                        <a href={cv.pdfUrl} target="_blank" rel="noopener noreferrer" download>
                          <Download className="h-4 w-4" />
                          Baixar Currículo PDF
                        </a>
                      </Button>
                    )}

                    {cv.linkedin && (
                      <Button asChild variant="outline" size="sm">
                        <a href={cv.linkedin} target="_blank" rel="noopener noreferrer">
                          <ExternalLink className="h-3.5 w-3.5" />
                          LinkedIn
                        </a>
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
      </div>
    </div>
  );
}
