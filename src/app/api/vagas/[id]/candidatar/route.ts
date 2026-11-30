import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

const applySchema = z.object({
  message: z.string().max(1000).optional().or(z.literal("")),
});

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json(
        { error: "Faça login ou crie sua conta gratuita para enviar seu currículo." },
        { status: 401 }
      );
    }

    const { id: jobId } = await params;
    const job = await prisma.job.findUnique({ where: { id: jobId } });
    if (!job || !job.active) {
      return NextResponse.json({ error: "Esta vaga não está mais ativa." }, { status: 404 });
    }

    const resume = await prisma.resume.findUnique({
      where: { userId: session.user.id },
    });

    if (!resume) {
      return NextResponse.json(
        {
          error: "Preencha seu currículo gratuito em 'Meu Currículo' antes de se candidatar.",
          needsResume: true,
        },
        { status: 400 }
      );
    }

    const body = await req.json();
    const parsed = applySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Mensagem inválida." }, { status: 400 });
    }

    const existing = await prisma.jobApplication.findUnique({
      where: {
        jobId_resumeId: {
          jobId: job.id,
          resumeId: resume.id,
        },
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: "Você já enviou sua candidatura para esta vaga." },
        { status: 409 }
      );
    }

    const application = await prisma.jobApplication.create({
      data: {
        jobId: job.id,
        resumeId: resume.id,
        message: parsed.data.message?.trim() || null,
      },
    });

    return NextResponse.json(
      {
        application,
        message: "Candidatura enviada com sucesso! A empresa já pode visualizar seu currículo.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Erro na candidatura:", error);
    return NextResponse.json({ error: "Erro ao registrar candidatura." }, { status: 500 });
  }
}
