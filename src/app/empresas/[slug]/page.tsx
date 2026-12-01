import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  BriefcaseBusiness,
  Clock,
  ExternalLink,
  Globe,
  MapPin,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { FALLBACK_BUSINESSES, hasDatabaseUrl } from "@/lib/demo-fallback";
import { auth } from "@/auth";
import { BusinessStatus } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  BusinessInstagramButton,
  BusinessWhatsAppButton,
  ShareOnWhatsAppButton,
} from "@/components/social-actions";
import { ViewTracker } from "@/components/view-tracker";
import { formatPhoneBR } from "@/lib/utils";
import { WORK_MODEL_LABELS } from "@/lib/constants";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const business = hasDatabaseUrl()
    ? await prisma.business.findUnique({
        where: { slug },
        include: { category: true },
      })
    : FALLBACK_BUSINESSES.find((b) => b.slug === slug);

  if (!business) {
    return { title: "Empresa não encontrada" };
  }

  const description =
    business.headline || business.description.slice(0, 155);
  const ogImageUrl = `/api/og?title=${encodeURIComponent(business.name)}&subtitle=${encodeURIComponent(
    description
  )}&badge=${encodeURIComponent(business.category.name)}&location=${encodeURIComponent(
    `${business.city}/${business.state}`
  )}`;

  return {
    title: `${business.name} — ${business.category.name} em ${business.city}/${business.state}`,
    description,
    openGraph: {
      title: `${business.name} | Banco de Negócios`,
      description,
      images: [ogImageUrl],
    },
  };
}

export default async function EmpresaDetalhePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const session = await auth();

  const business = hasDatabaseUrl()
    ? await prisma.business.findUnique({
        where: { slug },
        include: {
          category: true,
          user: { select: { id: true, name: true, loja: true, isVerifiedBrother: true } },
          images: { orderBy: { sortOrder: "asc" } },
          jobs: { where: { active: true }, orderBy: { createdAt: "desc" } },
        },
      })
    : FALLBACK_BUSINESSES.find((b) => b.slug === slug);

  if (!business) notFound();

  const isOwnerOrAdmin =
    session?.user?.role === "ADMIN" || session?.user?.id === business.userId;

  if (business.status !== BusinessStatus.ATIVO && !isOwnerOrAdmin) {
    notFound();
  }

  const mapsQuery = encodeURIComponent(
    `${business.address ? `${business.address}, ` : ""}${business.city} - ${business.state}`
  );
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <ViewTracker type="BUSINESS_VIEW" id={business.id} />

      <div>
        <Link
          href="/empresas"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0F2544]"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar ao Diretório de Empresas
        </Link>
      </div>

      {/* Header / Capa da Empresa */}
      <div className="overflow-hidden rounded-[4px] border border-slate-200 bg-white shadow-xs">
        <div className="h-44 sm:h-60 w-full bg-institutional-gradient relative">
          {business.coverUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={business.coverUrl}
              alt={business.name}
              className="h-full w-full object-cover opacity-85"
            />
          )}
        </div>

        <div className="p-6 sm:p-8 -mt-14 sm:-mt-16 relative flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-end gap-5">
            {business.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={business.logoUrl}
                alt={business.name}
                className="h-24 w-24 sm:h-28 sm:w-28 rounded-[4px] border-4 border-white bg-[#0F2544] object-cover shadow-none"
              />
            ) : (
              <div className="flex h-24 w-24 sm:h-28 sm:w-28 items-center justify-center rounded-[4px] border-4 border-white bg-[#0F2544] text-[#C9A227] text-3xl font-bold shadow-none">
                {business.name.slice(0, 2).toUpperCase()}
              </div>
            )}

            <div className="space-y-2 pt-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="default">{business.category.name}</Badge>
                {business.user.isVerifiedBrother && (
                  <Badge variant="success">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Irmão Empreendedor Verificado
                  </Badge>
                )}
                {business.status !== BusinessStatus.ATIVO && (
                  <Badge variant="warning">Visualização Privada ({business.status})</Badge>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl font-bold text-[#0F2544]">
                {business.name}
              </h1>

              <div className="flex flex-wrap items-center gap-4 text-sm text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-[#C9A227]" />
                  {business.city}/{business.state}
                </span>
                {business.user.loja && (
                  <span className="text-xs bg-slate-100 px-2.5 py-1 rounded-md font-medium text-slate-700">
                    {business.user.loja}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <BusinessWhatsAppButton
              businessId={business.id}
              businessName={business.name}
              whatsapp={business.whatsapp}
              size="lg"
            />
            {business.instagram && (
              <BusinessInstagramButton
                businessId={business.id}
                instagram={business.instagram}
                size="lg"
                showHandle
              />
            )}
            <ShareOnWhatsAppButton
              title={business.name}
              path={`/empresas/${business.slug}`}
              size="lg"
            />
          </div>
        </div>
      </div>

      {/* Conteúdo Principal + Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Sobre a Empresa</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {business.headline && (
                <p className="text-base font-semibold text-[#0F2544]">{business.headline}</p>
              )}
              <p className="text-sm sm:text-base text-slate-700 whitespace-pre-line leading-relaxed">
                {business.description}
              </p>
            </CardContent>
          </Card>

          {business.servicesText && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Produtos e Serviços Oferecidos</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-sm sm:text-base text-slate-700 whitespace-pre-line leading-relaxed">
                  {business.servicesText}
                </div>
              </CardContent>
            </Card>
          )}

          {business.images.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Galeria de Fotos</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {business.images.map((img) => (
                    <div
                      key={img.id}
                      className="overflow-hidden rounded-[4px] border border-slate-200 bg-slate-50"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={img.url}
                        alt={img.caption || business.name}
                        className="h-44 w-full object-cover"
                      />
                      {img.caption && (
                        <p className="p-2.5 text-xs text-slate-600 truncate">{img.caption}</p>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {business.jobs.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <BriefcaseBusiness className="h-5 w-5 text-[#C9A227]" />
                  <span>Vagas Abertas nesta Empresa</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {business.jobs.map((job) => (
                  <Link
                    key={job.id}
                    href={`/vagas/${job.id}`}
                    className="flex items-center justify-between gap-4 rounded-[4px] border border-slate-200 p-4 hover:border-[#0F2544] transition-colors"
                  >
                    <div>
                      <div className="font-semibold text-[#0F2544]">{job.title}</div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {job.city}/{job.state} • {WORK_MODEL_LABELS[job.workModel]}
                      </div>
                    </div>
                    <Badge variant="outline">Ver Vaga →</Badge>
                  </Link>
                ))}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Coluna Lateral de Contatos e Endereço */}
        <div className="lg:col-span-4 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Informações de Contato</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="space-y-1">
                <div className="text-xs font-semibold uppercase text-slate-400">WhatsApp Direto</div>
                <div className="font-medium text-slate-800">{formatPhoneBR(business.whatsapp)}</div>
              </div>

              {business.phone && (
                <div className="space-y-1">
                  <div className="text-xs font-semibold uppercase text-slate-400">Telefone Fixo</div>
                  <div className="inline-flex items-center gap-1.5 font-medium text-slate-800">
                    <Phone className="h-4 w-4 text-slate-400" />
                    {formatPhoneBR(business.phone)}
                  </div>
                </div>
              )}

              {business.openingHours && (
                <div className="space-y-1">
                  <div className="text-xs font-semibold uppercase text-slate-400">
                    Horário de Atendimento
                  </div>
                  <div className="inline-flex items-start gap-1.5 text-slate-700">
                    <Clock className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                    <span>{business.openingHours}</span>
                  </div>
                </div>
              )}

              {business.website && (
                <div className="space-y-1">
                  <div className="text-xs font-semibold uppercase text-slate-400">Website Oficial</div>
                  <a
                    href={
                      business.website.startsWith("http")
                        ? business.website
                        : `https://${business.website}`
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-medium text-[#0F2544] hover:underline break-all"
                  >
                    <Globe className="h-4 w-4 text-[#C9A227] shrink-0" />
                    <span>{business.website}</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                  </a>
                </div>
              )}

              <div className="border-t border-slate-100 pt-4 space-y-2">
                <div className="text-xs font-semibold uppercase text-slate-400">Localização</div>
                <p className="text-slate-700">
                  {business.address ? `${business.address} — ` : ""}
                  {business.city}/{business.state}
                </p>
                <Button asChild variant="outline" size="sm" className="w-full mt-2">
                  <a href={googleMapsUrl} target="_blank" rel="noopener noreferrer">
                    <MapPin className="h-4 w-4 text-[#0F2544]" />
                    Abrir no Google Maps
                  </a>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
