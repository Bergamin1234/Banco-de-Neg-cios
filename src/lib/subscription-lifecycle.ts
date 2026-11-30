import { prisma } from "@/lib/prisma";
import { BannerStatus, BusinessStatus, SubscriptionStatus } from "@prisma/client";

/**
 * Sincroniza automaticamente o ciclo de vida das assinaturas e banners expirados,
 * respeitando o prazo de carência configurável (padrão: SUBSCRIPTION_GRACE_DAYS = 5 dias).
 * Mantém todos os dados da empresa preservados para reativação rápida.
 */
export async function syncExpiredLifecycle(): Promise<void> {
  const now = new Date();
  const envGraceDays = Number(process.env.SUBSCRIPTION_GRACE_DAYS ?? "5");
  const defaultGraceMs = (Number.isFinite(envGraceDays) ? envGraceDays : 5) * 24 * 60 * 60 * 1000;

  // 1. Assinaturas cujo período venceu mas ainda estão na carência -> PAST_DUE
  await prisma.subscription.updateMany({
    where: {
      status: SubscriptionStatus.ACTIVE,
      currentPeriodEnd: { lt: now },
      OR: [
        { graceEndsAt: { gte: now } },
        { graceEndsAt: null },
      ],
    },
    data: {
      status: SubscriptionStatus.PAST_DUE,
    },
  });

  // 2. Assinaturas cujo prazo de carência já expirou -> EXPIRED e bloqueia anúncio público
  const expiredSubs = await prisma.subscription.findMany({
    where: {
      status: { in: [SubscriptionStatus.ACTIVE, SubscriptionStatus.PAST_DUE] },
      currentPeriodEnd: { lt: now },
    },
    include: {
      plan: { select: { graceDays: true } },
    },
  });

  const businessIdsToExpire: string[] = [];
  const subIdsToExpire: string[] = [];

  for (const sub of expiredSubs) {
    if (!sub.currentPeriodEnd) continue;
    const planGraceMs =
      typeof sub.plan?.graceDays === "number"
        ? sub.plan.graceDays * 24 * 60 * 60 * 1000
        : defaultGraceMs;
    const effectiveGraceEnd =
      sub.graceEndsAt ?? new Date(sub.currentPeriodEnd.getTime() + planGraceMs);

    if (effectiveGraceEnd < now) {
      subIdsToExpire.push(sub.id);
      businessIdsToExpire.push(sub.businessId);
    }
  }

  if (subIdsToExpire.length > 0) {
    await prisma.subscription.updateMany({
      where: { id: { in: subIdsToExpire } },
      data: { status: SubscriptionStatus.EXPIRED },
    });
  }

  for (const businessId of businessIdsToExpire) {
    const otherActive = await prisma.subscription.count({
      where: {
        businessId,
        status: { in: [SubscriptionStatus.ACTIVE, SubscriptionStatus.PAST_DUE] },
        id: { notIn: subIdsToExpire },
      },
    });

    if (otherActive === 0) {
      await prisma.business.updateMany({
        where: { id: businessId, status: BusinessStatus.ATIVO },
        data: { status: BusinessStatus.EXPIRADO },
      });
    }
  }

  // 3. Banners cuja vigência já encerrou -> EXPIRADO
  await prisma.promoBanner.updateMany({
    where: {
      status: BannerStatus.ATIVO,
      endDate: { lt: now },
    },
    data: {
      status: BannerStatus.EXPIRADO,
    },
  });
}
