import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { ContractType, WorkModel } from "@prisma/client";

const jobSchema = z.object({
  businessId: z.string().min(1),
  title: z.string().min(4, "Informe o título da vaga."),
  description: z.string().min(15, "Descreva as atividades da vaga."),
  requirements: z.string().optional().or(z.literal("")),
  area: z.string().min(2, "Selecione a área da vaga."),
  city: z.string().min(2, "Informe a cidade."),
  state: z.string().length(2, "Selecione a UF."),
  workModel: z.nativeEnum(WorkModel),
  contractType: z.nativeEnum(ContractType),
  salaryRange: z.string().optional().or(z.literal("")),
  contactWhatsapp: z.string().optional().or(z.literal("")),
  contactEmail: z.string().optional().or(z.literal("")),
});

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
    }

    const body = await req.json();
    const parsed = jobSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Dados da vaga inválidos." },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const business = await prisma.business.findUnique({ where: { id: data.businessId } });
    if (!business || (business.userId !== session.user.id && session.user.role !== "ADMIN")) {
      return NextResponse.json({ error: "Sem permissão para publicar vaga nesta empresa." }, { status: 403 });
    }

    const job = await prisma.job.create({
      data: {
        businessId: business.id,
        title: data.title.trim(),
        description: data.description.trim(),
        requirements: data.requirements?.trim() || null,
        area: data.area.trim(),
        city: data.city.trim(),
        state: data.state.toUpperCase(),
        workModel: data.workModel,
        contractType: data.contractType,
        salaryRange: data.salaryRange?.trim() || null,
        contactWhatsapp: data.contactWhatsapp?.trim() || business.whatsapp,
        contactEmail: data.contactEmail?.trim() || null,
        active: true,
      },
    });

    return NextResponse.json({ job, message: "Vaga gratuita publicada com sucesso!" }, { status: 201 });
  } catch (error) {
    console.error("Erro ao publicar vaga:", error);
    return NextResponse.json({ error: "Erro ao publicar vaga." }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
    }

    const { jobId, active } = await req.json();
    const job = await prisma.job.findUnique({
      where: { id: String(jobId) },
      include: { business: true },
    });

    if (!job || (job.business.userId !== session.user.id && session.user.role !== "ADMIN")) {
      return NextResponse.json({ error: "Sem permissão." }, { status: 403 });
    }

    const updated = await prisma.job.update({
      where: { id: job.id },
      data: { active: Boolean(active) },
    });

    return NextResponse.json({ job: updated });
  } catch {
    return NextResponse.json({ error: "Erro ao atualizar status da vaga." }, { status: 500 });
  }
}
