import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { syncExpiredLifecycle } from "@/lib/subscription-lifecycle";
import { getPaymentProvider } from "@/lib/payments";
import { SubscriptionStatus } from "@prisma/client";
import { AdvertiserDashboard } from "./advertiser-dashboard";
import { PageBreadcrumb } from "@/components/layout/breadcrumb";

export const metadata = {
  title: "Painel do Anunciante",
};

export const dynamic = "force-dynamic";

export default async function PainelEmpresaPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/entrar?callbackUrl=/painel/empresa");
  }

  await syncExpiredLifecycle();

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
  });

  if (!user) {
    redirect("/entrar");
  }

  // Se for ADMIN sem empresa própria, carrega a primeira empresa para inspeção/teste
  const business =
    (await prisma.business.findFirst({
      where: { userId: user.id },
      include: { images: { orderBy: { sortOrder: "asc" } } },
    })) ??
    (user.role === "ADMIN"
      ? await prisma.business.findFirst({
          orderBy: { createdAt: "asc" },
          include: { images: { orderBy: { sortOrder: "asc" } } },
        })
      : null);

  const [categories, plans, bannerFormats, payments] = await Promise.all([
    prisma.category.findMany({
      select: { id: true, name: true },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.subscriptionPlan.findMany({
      where: { active: true },
      orderBy: { priceCents: "asc" },
    }),
    prisma.bannerFormatConfig.findMany({
      where: { active: true },
      orderBy: { priceCents: "desc" },
    }),
    prisma.payment.findMany({
      where: { userId: business ? business.userId : user.id },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
  ]);

  const activeSubRecord = business
    ? await prisma.subscription.findFirst({
        where: {
          businessId: business.id,
          status: { in: [SubscriptionStatus.ACTIVE, SubscriptionStatus.PAST_DUE] },
        },
        orderBy: { currentPeriodEnd: "desc" },
        include: { plan: true },
      })
    : null;

  const [banners, jobs] = business
    ? await Promise.all([
        prisma.promoBanner.findMany({
          where: { businessId: business.id },
          orderBy: { createdAt: "desc" },
        }),
        prisma.job.findMany({
          where: { businessId: business.id },
          orderBy: { createdAt: "desc" },
          include: { _count: { select: { applications: true } } },
        }),
      ])
    : [[], []];

  const provider = getPaymentProvider();

  return (
    <div>
      <PageBreadcrumb items={[{ label: "Painel do Anunciante" }]} />
      <AdvertiserDashboard
      user={{
        id: user.id,
        name: user.name,
        email: user.email,
        loja: user.loja,
        cim: user.cim,
        isVerifiedBrother: user.isVerifiedBrother,
      }}
      business={business}
      categories={categories}
      plans={plans}
      activeSubscription={
        activeSubRecord
          ? {
              id: activeSubRecord.id,
              status: activeSubRecord.status,
              currentPeriodEnd: activeSubRecord.currentPeriodEnd?.toISOString() ?? null,
              graceEndsAt: activeSubRecord.graceEndsAt?.toISOString() ?? null,
              planName: activeSubRecord.plan.name,
            }
          : null
      }
      payments={payments.map((p) => ({
        id: p.id,
        referenceType: p.referenceType,
        amountCents: p.amountCents,
        status: p.status,
        provider: p.provider,
        pixQrCode: p.pixQrCode,
        pixCopyPaste: p.pixCopyPaste,
        paidAt: p.paidAt?.toISOString() ?? null,
        createdAt: p.createdAt.toISOString(),
      }))}
      bannerFormats={bannerFormats}
      banners={banners.map((b) => ({
        id: b.id,
        title: b.title,
        position: b.position,
        priceCents: b.priceCents,
        startDate: b.startDate.toISOString(),
        endDate: b.endDate.toISOString(),
        status: b.status,
        viewsCount: b.viewsCount,
        clicksCount: b.clicksCount,
      }))}
      jobs={jobs.map((j) => ({
        id: j.id,
        title: j.title,
        area: j.area,
        city: j.city,
        state: j.state,
        workModel: j.workModel,
        contractType: j.contractType,
        active: j.active,
        viewsCount: j.viewsCount,
        applicationsCount: j._count.applications,
        createdAt: j.createdAt.toISOString(),
      }))}
      isMockPaymentMode={provider.name === "MOCK" || user.role === "ADMIN"}
      />
    </div>
  );
}
