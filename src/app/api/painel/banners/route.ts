import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getPaymentProvider } from "@/lib/payments";
import { BannerPosition, BannerStatus, PaymentReferenceType, PaymentStatus } from "@prisma/client";

const createBannerSchema = z.object({
  businessId: z.string().min(1),
  position: z.nativeEnum(BannerPosition),
  categoryId: z.string().optional().or(z.literal("")),
  title: z.string().min(5, "Informe um título chamativo para a promoção."),
  subtitle: z.string().max(180).optional().or(z.literal("")),
  imageUrl: z.string().min(1, "Envie a imagem do banner."),
  whatsappNumber: z.string().optional().or(z.literal("")),
  whatsappMessage: z.string().optional().or(z.literal("")),
  instagramHandle: z.string().optional().or(z.literal("")),
  targetUrl: z.string().optional().or(z.literal("")),
});

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
    }

    const body = await req.json();
    const parsed = createBannerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Dados do banner inválidos." },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const business = await prisma.business.findUnique({ where: { id: data.businessId } });
    if (!business || (business.userId !== session.user.id && session.user.role !== "ADMIN")) {
      return NextResponse.json({ error: "Sem permissão para esta empresa." }, { status: 403 });
    }

    const formatConfig = await prisma.bannerFormatConfig.findUnique({
      where: { position: data.position },
    });
    const priceCents = formatConfig?.priceCents ?? 6000;

    const now = new Date();
    const endDate = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    const banner = await prisma.promoBanner.create({
      data: {
        businessId: business.id,
        categoryId: data.categoryId || business.categoryId,
        title: data.title.trim(),
        subtitle: data.subtitle?.trim() || null,
        imageUrl: data.imageUrl.trim(),
        mobileImageUrl: data.imageUrl.trim(),
        whatsappNumber: data.whatsappNumber?.trim() || business.whatsapp,
        whatsappMessage: data.whatsappMessage?.trim() || null,
        instagramHandle: data.instagramHandle?.trim() || business.instagram,
        targetUrl: data.targetUrl?.trim() || business.website,
        position: data.position,
        priceCents,
        startDate: now,
        endDate,
        status: BannerStatus.PENDENTE_PAGAMENTO,
      },
    });

    const user = await prisma.user.findUnique({ where: { id: session.user.id } });
    const provider = getPaymentProvider();

    const payment = await prisma.payment.create({
      data: {
        userId: session.user.id,
        referenceType: PaymentReferenceType.BANNER,
        referenceId: banner.id,
        amountCents: priceCents,
        status: PaymentStatus.PENDING,
        provider: provider.name,
        paymentMethod: "PIX",
      },
    });

    const charge = await provider.createPixCharge({
      paymentId: payment.id,
      amountCents: priceCents,
      description: `Banner ${data.position} — ${banner.title}`,
      customer: {
        name: user?.name || session.user.name,
        email: user?.email || session.user.email,
        phone: user?.phone,
      },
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

    return NextResponse.json({ banner, payment: updatedPayment }, { status: 201 });
  } catch (error) {
    console.error("Erro ao contratar banner:", error);
    return NextResponse.json({ error: "Erro ao criar contratação de banner." }, { status: 500 });
  }
}
