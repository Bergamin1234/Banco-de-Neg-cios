import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Building2, MapPin } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { FALLBACK_JOBS, hasDatabaseUrl } from "@/lib/demo-fallback";
import { auth } from "@/auth";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ShareOnWhatsAppButton } from "@/components/social-actions";
import { ViewTracker } from "@/components/view-tracker";
import { CONTRACT_TYPE_LABELS, WORK_MODEL_LABELS } from "@/lib/constants";
import { formatDateBR } from "@/lib/utils";
import { JobApplyBox } from "./job-apply-box";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const job = hasDatabaseUrl()
    ? await prisma.job.findUnique({
        where: { id },
        include: { business: { select: { name: true } } },
      })
    : FALLBACK_JOBS.find((j) => j.id === id);

  if (!job) return { title: "Vaga não encontrada" };

  const subtitle = `${job.business.name} • ${WORK_MODEL_LABELS[job.workModel]} • ${job.city}/${job.state}`;
  const ogImage = `/api/og?title=${encodeURIComponent(job.title)}&subtitle=${encodeURIComponent(
    subtitle
  )}&badge=${encodeURIComponent("VAGA GRATUITA")}&location=${encodeURIComponent(
    `${job.city}/${job.state}`
  )}`;

  return {
    title: `${job.title} — ${job.business.name}`,
    description: job.description.slice(0, 160),
    openGraph: {
      title: `Vaga: ${job.title} | Banco de Negócios`,
      description: subtitle,
      images: [ogImage],
    },
  };
}

export default async function VagaDetalhePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();

  const job = hasDatabaseUrl()
    ? await prisma.job.findUnique({
        where: { id },
        include: {
          business: {
            select: {
              id: true,
              name: true,
              slug: true,
              logoUrl: true,
              city: true,
              state: true,
            },
          },
        },
      })
    : FALLBACK_JOBS.find((j) => j.id === id);

  if (!job) notFound();

  const userResume =
    session?.user && hasDatabaseUrl()
      ? await prisma.resume.findUnique({
          where: { userId: session.user.id },
          select: { id: true },
        })
      : null;

  const existingApp =
    userResume && hasDatabaseUrl()
      ? await prisma.jobApplication.findUnique({
          where: {
            jobId_resumeId: {
              jobId: job.id,
              resumeId: userResume.id,
            },
          },
        })
      : null;

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <ViewTracker type="JOB_VIEW" id={job.id} />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/vagas"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0F2544]"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar ao Mural de Vagas
        </Link>

        <ShareOnWhatsAppButton
          title={`Vaga: ${job.title} (${job.business.name})`}
          path={`/vagas/${job.id}`}
          size="sm"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-6">
          <Card>
            <CardContent className="p-6 sm:p-8 space-y-5">
              <div className="flex items-start gap-4">
                {job.business.logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={job.business.logoUrl}
                    alt={job.business.name}
                    className="h-16 w-16 rounded-2xl object-cover border border-slate-200 bg-[#0F2544]"
                  />
                ) : (
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#0F2544] text-[#C9A227]">
                    <Building2 className="h-7 w-7" />
                  </div>
                )}

                <div className="space-y-1.5">
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F2544]">
                    {job.title}
                  </h1>
                  <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600">
                    <Link
                      href={`/empresas/${job.business.slug}`}
                      className="font-semibold text-[#0F2544] hover:underline"
                    >
                      {job.business.name}
                    </Link>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-4 w-4 text-[#C9A227]" />
                      {job.city}/{job.state}
                    </span>
                    <span className="text-xs text-slate-400">
                      Publicada em {formatDateBR(job.createdAt)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <Badge variant="default">{WORK_MODEL_LABELS[job.workModel]}</Badge>
                <Badge variant="secondary">{CONTRACT_TYPE_LABELS[job.contractType]}</Badge>
                <Badge variant="outline">{job.area}</Badge>
                {job.salaryRange && <Badge variant="gold">{job.salaryRange}</Badge>}
              </div>

              <div className="border-t border-slate-100 pt-5 space-y-3">
                <h2 className="text-base font-bold text-[#0F2544]">Descrição das Atividades</h2>
                <p className="text-sm sm:text-base text-slate-700 whitespace-pre-line leading-relaxed">
                  {job.description}
                </p>
              </div>

              {job.requirements && (
                <div className="border-t border-slate-100 pt-5 space-y-3">
                  <h2 className="text-base font-bold text-[#0F2544]">Requisitos e Qualificações</h2>
                  <p className="text-sm sm:text-base text-slate-700 whitespace-pre-line leading-relaxed">
                    {job.requirements}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-4">
          <Card className="sticky top-24">
            <CardHeader>
              <CardTitle className="text-lg">Candidatar-se Gratuitamente</CardTitle>
            </CardHeader>
            <CardContent>
              <JobApplyBox
                jobId={job.id}
                jobTitle={job.title}
                businessName={job.business.name}
                contactWhatsapp={job.contactWhatsapp}
                contactEmail={job.contactEmail}
                isAuthenticated={Boolean(session?.user)}
                hasResume={Boolean(userResume)}
                alreadyApplied={Boolean(existingApp)}
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
