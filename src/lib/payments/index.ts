import { prisma } from "@/lib/prisma";
import {
  BannerStatus,
  BusinessStatus,
  PaymentReferenceType,
  PaymentStatus,
  PlanInterval,
  SubscriptionStatus,
} from "@prisma/client";
import { AsaasPaymentProvider } from "./asaas-provider";
import { MercadoPagoPaymentProvider } from "./mercadopago-provider";
import { MockPaymentProvider } from "./mock-provider";
import { PaymentProvider } from "./types";

export * from "./types";

export function getPaymentProvider(): PaymentProvider {
  const configured = (process.env.PAYMENT_PROVIDER || "MOCK").toUpperCase();
  if (configured === "ASAAS" && process.env.ASAAS_API_KEY) {
    return new AsaasPaymentProvider();
  }
  if (configured === "MERCADOPAGO" && process.env.MERCADOPAGO_ACCESS_TOKEN) {
    return new MercadoPagoPaymentProvider();
  }
  return new MockPaymentProvider();
}

export async function confirmPaymentAndActivate(paymentId: string) {
  const payment = await prisma.payment.findUnique({
    where: { id: paymentId },
  });

  if (!payment) {
    throw new Error("Pagamento não encontrado.");
  }

  if (payment.status === PaymentStatus.PAID) {
    return payment;
  }

  const now = new Date();

  const updatedPayment = await prisma.payment.update({
    where: { id: payment.id },
    data: {
      status: PaymentStatus.PAID,
      paidAt: now,
    },
  });

  if (payment.referenceType === PaymentReferenceType.SUBSCRIPTION) {
    const subscription = await prisma.subscription.findUnique({
      where: { id: payment.referenceId },
      include: { plan: true, business: true },
    });

    if (subscription) {
      const days = subscription.plan.interval === PlanInterval.YEARLY ? 365 : 30;
      const baseStart =
        subscription.currentPeriodEnd && subscription.currentPeriodEnd > now
          ? subscription.currentPeriodEnd
          : now;
      const periodEnd = new Date(baseStart.getTime() + days * 24 * 60 * 60 * 1000);
      const graceEndsAt = new Date(
        periodEnd.getTime() + subscription.plan.graceDays * 24 * 60 * 60 * 1000
      );

      await prisma.subscription.update({
        where: { id: subscription.id },
        data: {
          status: SubscriptionStatus.ACTIVE,
          currentPeriodStart: now,
          currentPeriodEnd: periodEnd,
          graceEndsAt,
        },
      });

      if (
        subscription.business.status === BusinessStatus.PENDENTE_PAGAMENTO ||
        subscription.business.status === BusinessStatus.EXPIRADO
      ) {
        await prisma.business.update({
          where: { id: subscription.businessId },
          data: { status: BusinessStatus.ATIVO },
        });
      }
    }
  } else if (payment.referenceType === PaymentReferenceType.BANNER) {
    const banner = await prisma.promoBanner.findUnique({
      where: { id: payment.referenceId },
    });

    if (banner) {
      const startDate = banner.startDate > now ? banner.startDate : now;
      const endDate =
        banner.endDate > startDate
          ? banner.endDate
          : new Date(startDate.getTime() + 30 * 24 * 60 * 60 * 1000);

      await prisma.promoBanner.update({
        where: { id: banner.id },
        data: {
          status: BannerStatus.ATIVO,
          startDate,
          endDate,
        },
      });
    }
  }

  return updatedPayment;
}
