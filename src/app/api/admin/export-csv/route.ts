import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { formatDateBR } from "@/lib/utils";

function escapeCsv(val: string | number | null | undefined): string {
  const s = String(val ?? "");
  if (s.includes(";") || s.includes('"') || s.includes("\n")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export async function GET() {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Acesso negado." }, { status: 403 });
  }

  const subscriptions = await prisma.subscription.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      business: {
        include: {
          user: { select: { name: true, email: true, loja: true, cim: true } },
          category: { select: { name: true } },
        },
      },
      plan: true,
    },
  });

  const headers = [
    "Empresa",
    "Categoria",
    "Responsavel",
    "Email",
    "Loja",
    "CIM",
    "Plano",
    "Valor_BRL",
    "Status_Assinatura",
    "Status_Anuncio",
    "Inicio_Vigencia",
    "Fim_Vigencia",
    "Fim_Carencia",
  ];

  const rows = subscriptions.map((s) => [
    escapeCsv(s.business.name),
    escapeCsv(s.business.category.name),
    escapeCsv(s.business.user.name),
    escapeCsv(s.business.user.email),
    escapeCsv(s.business.user.loja || "-"),
    escapeCsv(s.business.user.cim || "-"),
    escapeCsv(s.plan.name),
    escapeCsv((s.plan.priceCents / 100).toFixed(2).replace(".", ",")),
    escapeCsv(s.status),
    escapeCsv(s.business.status),
    escapeCsv(formatDateBR(s.currentPeriodStart)),
    escapeCsv(formatDateBR(s.currentPeriodEnd)),
    escapeCsv(formatDateBR(s.graceEndsAt)),
  ]);

  const csvBody = "\uFEFF" + [headers.join(";"), ...rows.map((r) => r.join(";"))].join("\r\n");

  return new NextResponse(csvBody, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="relatorio-assinaturas-${new Date()
        .toISOString()
        .slice(0, 10)}.csv"`,
    },
  });
}
