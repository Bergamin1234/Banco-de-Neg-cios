import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { syncExpiredLifecycle } from "@/lib/subscription-lifecycle";
import {
  BusinessStatus,
  PaymentReferenceType,
  PaymentStatus,
  PlanInterval,
  ResumeAffiliation,
  SubscriptionStatus,
} from "@prisma/client";
import { AdminDashboard } from "./admin-dashboard";
import { PageBreadcrumb } from "@/components/layout/breadcrumb";

export const metadata = {
  title: "Painel Administrativo",
};

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/entrar?callbackUrl=/admin");
  }
  if (session.user.role !== "ADMIN") {
    redirect("/");
  }

  await syncExpiredLifecycle();

  const [
    businesses,
    categories,
    plans,
    bannerFormats,
    banners,
    subscriptions,
    paidBannerPayments,
    resumeGroups,
  ] = await Promise.all([
    prisma.business.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        category: { select: { name: true } },
        user: { select: { name: true, email: true, loja: true, cim: true, isVerifiedBrother: true } },
      },
    }),
    prisma.category.findMany({
      orderBy: { sortOrder: "asc" },
      include: { _count: { select: { businesses: true } } },
    }),
    prisma.subscriptionPlan.findMany({
      orderBy: { priceCents: "asc" },
    }),
    prisma.bannerFormatConfig.findMany({
      orderBy: { priceCents: "desc" },
    }),
    prisma.promoBanner.findMany({
      orderBy: { createdAt: "desc" },
      include: { business: { select: { name: true } } },
    }),
    prisma.subscription.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        business: {
          include: { user: { select: { name: true } } },
        },
        plan: true,
      },
    }),
    prisma.payment.aggregate({
      where: {
        referenceType: PaymentReferenceType.BANNER,
        status: PaymentStatus.PAID,
      },
      _sum: { amountCents: true },
    }),
    prisma.resume.groupBy({
      by: ["affiliation"],
      _count: { _all: true },
    }),
  ]);

  const activeBusinesses = businesses.filter((b) => b.status === BusinessStatus.ATIVO).length;
  const pendingBusinesses = businesses.filter(
    (b) =>
      b.status === BusinessStatus.EM_ANALISE ||
      b.status === BusinessStatus.PENDENTE_PAGAMENTO
  ).length;

  // Cálculo de MRR (mensalizando planos anuais: R$ 200 / 12)
  const mrrCents = subscriptions
    .filter((s) => s.status === SubscriptionStatus.ACTIVE)
    .reduce((sum, s) => {
      const monthlyEquivalent =
        s.plan.interval === PlanInterval.YEARLY
          ? Math.round(s.plan.priceCents / 12)
          : s.plan.priceCents;
      return sum + monthlyEquivalent;
    }, 0);

  const totalWhatsappClicks = businesses.reduce((acc, b) => acc + b.whatsappClicks, 0);
  const totalInstagramClicks = businesses.reduce((acc, b) => acc + b.instagramClicks, 0);
  const totalBannerClicks = banners.reduce((acc, b) => acc + b.clicksCount, 0);

  const resumesByAffiliation: Record<ResumeAffiliation, number> = {
    MACOM: 0,
    DEMOLAY: 0,
    FDJ: 0,
    COMUNIDADE: 0,
  };
  for (const g of resumeGroups) {
    resumesByAffiliation[g.affiliation] = g._count._all;
  }

  return (
    <div>
      <PageBreadcrumb items={[{ label: "Painel Administrativo" }]} />
      <AdminDashboard
      kpis={{
        activeBusinesses,
        pendingBusinesses,
        mrrCents,
        bannerRevenueCents: paidBannerPayments._sum.amountCents ?? 0,
        totalWhatsappClicks,
        totalInstagramClicks,
        totalBannerClicks,
        resumesByAffiliation,
      }}
      businesses={businesses.map((b) => ({
        id: b.id,
        name: b.name,
        slug: b.slug,
        headline: b.headline,
        city: b.city,
        state: b.state,
        whatsapp: b.whatsapp,
        instagram: b.instagram,
        logoUrl: b.logoUrl,
        status: b.status,
        featured: b.featured,
        viewsCount: b.viewsCount,
        whatsappClicks: b.whatsappClicks,
        instagramClicks: b.instagramClicks,
        categoryName: b.category.name,
        ownerName: b.user.name,
        ownerEmail: b.user.email,
        loja: b.user.loja,
        cim: b.user.cim,
        isVerifiedBrother: b.user.isVerifiedBrother,
      }))}
      categories={categories.map((c) => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        icon: c.icon,
        sortOrder: c.sortOrder,
        businessesCount: c._count.businesses,
      }))}
      plans={plans}
      bannerFormats={bannerFormats}
      banners={banners.map((b) => ({
        id: b.id,
        title: b.title,
        position: b.position,
        priceCents: b.priceCents,
        status: b.status,
        startDate: b.startDate.toISOString(),
        endDate: b.endDate.toISOString(),
        viewsCount: b.viewsCount,
        clicksCount: b.clicksCount,
        businessName: b.business?.name ?? null,
      }))}
      subscriptionsReport={subscriptions.map((s) => ({
        id: s.id,
        businessName: s.business.name,
        ownerName: s.business.user.name,
        planName: s.plan.name,
        priceCents: s.plan.priceCents,
        status: s.status,
        businessStatus: s.business.status,
        currentPeriodEnd: s.currentPeriodEnd?.toISOString() ?? null,
        graceEndsAt: s.graceEndsAt?.toISOString() ?? null,
      }))}
      />
    </div>
  );
}
