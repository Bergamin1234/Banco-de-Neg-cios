import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getPaymentProvider } from "@/lib/payments";
import { PaymentReferenceType, PaymentStatus, SubscriptionStatus } from "@prisma/client";

const checkoutSchema = z.object({
  type: z.enum(["SUBSCRIPTION", "BANNER"]),
  planId: z.string().optional(),
  businessId: z.string().optional(),
  bannerId: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
    }

    const body = await req.json();
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Parâmetros de checkout inválidos." }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { id: session.user.id } });
    if (!user) {
      return NextResponse.json({ error: "Usuário não encontrado." }, { status: 404 });
    }

    const provider = getPaymentProvider();

    if (parsed.data.type === "SUBSCRIPTION") {
      if (!parsed.data.planId || !parsed.data.businessId) {
        return NextResponse.json(
          { error: "Informe o plano e a empresa para gerar a assinatura." },
          { status: 400 }
        );
      }

      const [plan, business] = await Promise.all([
        prisma.subscriptionPlan.findUnique({ where: { id: parsed.data.planId } }),
        prisma.business.findUnique({ where: { id: parsed.data.businessId } }),
      ]);

      if (!plan || !plan.active) {
        return NextResponse.json({ error: "Plano indisponível." }, { status: 404 });
      }
      if (!business || (business.userId !== user.id && user.role !== "ADMIN")) {
        return NextResponse.json({ error: "Empresa inválida ou sem permissão." }, { status: 403 });
      }

      const subscription = await prisma.subscription.create({
        data: {
          businessId: business.id,
          planId: plan.id,
          status: SubscriptionStatus.PENDING,
          paymentMethod: "PIX",
        },
      });

      const payment = await prisma.payment.create({
        data: {
          userId: user.id,
          referenceType: PaymentReferenceType.SUBSCRIPTION,
          referenceId: subscription.id,
          amountCents: plan.priceCents,
          status: PaymentStatus.PENDING,
          provider: provider.name,
          paymentMethod: "PIX",
        },
      });

      const charge = await provider.createPixCharge({
        paymentId: payment.id,
        amountCents: plan.priceCents,
        description: `Assinatura ${plan.name} — ${business.name}`,
        customer: { name: user.name, email: user.email, phone: user.phone },
        interval: plan.interval,
      });

      const updatedPayment = await prisma.payment.update({
        where: { id: payment.id },
        data: {
          externalId: charge.externalId,
          pixQrCode: charge.pixQrCode,
          pixCopyPaste: charge.pixCopyPaste,
          invoiceUrl: charge.invoiceUrl,
        },
      });

      return NextResponse.json({ payment: updatedPayment });
    }

    // Checkout de Banner
    if (!parsed.data.bannerId) {
      return NextResponse.json({ error: "Banner não informado." }, { status: 400 });
    }

    const banner = await prisma.promoBanner.findUnique({
      where: { id: parsed.data.bannerId },
      include: { business: true },
    });

    if (!banner) {
      return NextResponse.json({ error: "Banner não encontrado." }, { status: 404 });
    }
    if (banner.business && banner.business.userId !== user.id && user.role !== "ADMIN") {
      return NextResponse.json({ error: "Sem permissão para este banner." }, { status: 403 });
    }

    const payment = await prisma.payment.create({
      data: {
        userId: user.id,
        referenceType: PaymentReferenceType.BANNER,
        referenceId: banner.id,
        amountCents: banner.priceCents,
        status: PaymentStatus.PENDING,
        provider: provider.name,
        paymentMethod: "PIX",
      },
    });

    const charge = await provider.createPixCharge({
      paymentId: payment.id,
      amountCents: banner.priceCents,
      description: `Banner Promocional (${banner.position}) — ${banner.title}`,
      customer: { name: user.name, email: user.email, phone: user.phone },
    });

    const updatedPayment = await prisma.payment.update({
      where: { id: payment.id },
      data: {
        externalId: charge.externalId,
        pixQrCode: charge.pixQrCode,
        pixCopyPaste: charge.pixCopyPaste,
        invoiceUrl: charge.invoiceUrl,
      },
    });

    return NextResponse.json({ payment: updatedPayment });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Erro ao processar pagamento PIX.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
