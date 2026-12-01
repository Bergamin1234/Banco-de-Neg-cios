import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { ResumeDashboard } from "./resume-dashboard";
import { PageBreadcrumb } from "@/components/layout/breadcrumb";

export const metadata = {
  title: "Meu Currículo Gratuito",
};

export const dynamic = "force-dynamic";

export default async function PainelCurriculoPage({
  searchParams,
}: {
  searchParams: Promise<{ aviso?: string }>;
}) {
  const session = await auth();
  if (!session?.user) {
    redirect("/entrar?callbackUrl=/painel/curriculo");
  }

  const params = await searchParams;

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      resume: {
        include: {
          applications: {
            orderBy: { createdAt: "desc" },
            include: {
              job: {
                include: { business: { select: { name: true } } },
              },
            },
          },
        },
      },
    },
  });

  if (!user) redirect("/entrar");

  const resume = user.resume;

  return (
    <div>
      <PageBreadcrumb items={[{ label: "Meu Currículo Gratuito" }]} />
      <ResumeDashboard
      user={{ name: user.name, email: user.email, phone: user.phone }}
      initialResume={
        resume
          ? {
              ...resume,
              lgpdConsentAt: resume.lgpdConsentAt.toISOString(),
            }
          : null
      }
      applications={
        resume?.applications.map((a) => ({
          id: a.id,
          status: a.status,
          createdAt: a.createdAt.toISOString(),
          job: {
            id: a.job.id,
            title: a.job.title,
            city: a.job.city,
            state: a.job.state,
            workModel: a.job.workModel,
            businessName: a.job.business.name,
          },
        })) ?? []
      }
      restrictedNotice={params.aviso === "acesso-restrito"}
      />
    </div>
  );
}
