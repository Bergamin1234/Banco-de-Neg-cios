import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { confirmPaymentAndActivate, getPaymentProvider } from "@/lib/payments";

export async function POST(req: Request) {
  try {
    const rawBody = await req.text();
    const provider = getPaymentProvider();
    const result = await provider.parseWebhook(req, rawBody);

    if (!result.valid) {
      return NextResponse.json({ error: "Assinatura de webhook inválida." }, { status: 401 });
    }

    if (result.paid) {
      let targetPaymentId = result.paymentReferenceId;

      if (!targetPaymentId && result.externalId) {
        const found = await prisma.payment.findFirst({
          where: { externalId: result.externalId },
        });
        targetPaymentId = found?.id;
      }

      if (targetPaymentId) {
        await confirmPaymentAndActivate(targetPaymentId);
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Erro no webhook de pagamentos:", error);
    return NextResponse.json({ error: "Erro ao processar webhook." }, { status: 500 });
  }
}
