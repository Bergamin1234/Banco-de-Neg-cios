import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { confirmPaymentAndActivate, getPaymentProvider } from "@/lib/payments";

const schema = z.object({
  paymentId: z.string().min(1),
});

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
    }

    const provider = getPaymentProvider();
    if (provider.name !== "MOCK" && session.user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Simulação disponível apenas em modo MOCK ou por Administrador." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Pagamento inválido." }, { status: 400 });
    }

    const payment = await prisma.payment.findUnique({
      where: { id: parsed.data.paymentId },
    });

    if (!payment) {
      return NextResponse.json({ error: "Cobrança não encontrada." }, { status: 404 });
    }

    if (payment.userId !== session.user.id && session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Acesso negado." }, { status: 403 });
    }

    const confirmed = await confirmPaymentAndActivate(payment.id);
    return NextResponse.json({
      payment: confirmed,
      message: "Pagamento PIX confirmado e recurso ativado imediatamente!",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Erro ao confirmar pagamento.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
