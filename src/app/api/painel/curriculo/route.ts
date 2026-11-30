import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getStorageProvider } from "@/lib/storage";
import { ResumeAffiliation } from "@prisma/client";

const resumeSchema = z.object({
  fullName: z.string().min(3, "Informe seu nome completo."),
  photoUrl: z.string().optional().or(z.literal("")),
  affiliation: z.nativeEnum(ResumeAffiliation, {
    errorMap: () => ({ message: "Selecione obrigatoriamente seu vínculo/origem." }),
  }),
  headline: z.string().min(3, "Informe o cargo pretendido."),
  area: z.string().min(2, "Selecione a área de atuação."),
  summary: z.string().min(15, "Escreva um breve resumo profissional (mínimo 15 caracteres)."),
  experiences: z.string().optional().or(z.literal("")),
  education: z.string().optional().or(z.literal("")),
  city: z.string().min(2, "Informe sua cidade."),
  state: z.string().length(2, "Selecione sua UF."),
  whatsapp: z.string().min(10, "Informe seu telefone/WhatsApp com DDD."),
  linkedin: z.string().optional().or(z.literal("")),
  pdfUrl: z.string().optional().or(z.literal("")),
  skillsText: z.string().optional().or(z.literal("")),
  isPublic: z.boolean().default(true),
  lgpdConsent: z.literal(true, {
    errorMap: () => ({
      message: "É obrigatório aceitar o termo de consentimento LGPD para salvar seu currículo.",
    }),
  }),
});

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
    }

    const body = await req.json();
    const parsed = resumeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Dados do currículo inválidos." },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const skills = (data.skillsText || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 20);

    const existing = await prisma.resume.findUnique({
      where: { userId: session.user.id },
    });

    const payload = {
      fullName: data.fullName.trim(),
      photoUrl: data.photoUrl?.trim() || null,
      affiliation: data.affiliation,
      headline: data.headline.trim(),
      area: data.area.trim(),
      summary: data.summary.trim(),
      experiences: data.experiences?.trim() || null,
      education: data.education?.trim() || null,
      city: data.city.trim(),
      state: data.state.toUpperCase(),
      phone: data.whatsapp.trim(),
      whatsapp: data.whatsapp.trim(),
      linkedin: data.linkedin?.trim() || null,
      pdfUrl: data.pdfUrl?.trim() || null,
      skills,
      isPublic: data.isPublic,
      lgpdConsentAt: existing?.lgpdConsentAt ?? new Date(),
    };

    const resume = existing
      ? await prisma.resume.update({
          where: { userId: session.user.id },
          data: payload,
        })
      : await prisma.resume.create({
          data: {
            ...payload,
            userId: session.user.id,
          },
        });

    return NextResponse.json({
      resume,
      message: "Currículo salvo com sucesso! Cadastro 100% gratuito.",
    });
  } catch (error) {
    console.error("Erro ao salvar currículo:", error);
    return NextResponse.json({ error: "Erro interno ao salvar currículo." }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
    }

    const { isPublic } = await req.json();
    const updated = await prisma.resume.update({
      where: { userId: session.user.id },
      data: { isPublic: Boolean(isPublic) },
    });

    return NextResponse.json({
      resume: updated,
      message: updated.isPublic
        ? "Seu currículo agora está visível para empresas e recrutadores."
        : "Seu currículo foi ocultado imediatamente conforme sua preferência LGPD.",
    });
  } catch {
    return NextResponse.json({ error: "Currículo ainda não cadastrado." }, { status: 400 });
  }
}

export async function DELETE() {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
    }

    const resume = await prisma.resume.findUnique({
      where: { userId: session.user.id },
    });

    const storage = getStorageProvider();
    if (resume?.pdfUrl) await storage.delete(resume.pdfUrl);
    if (resume?.photoUrl) await storage.delete(resume.photoUrl);

    await prisma.user.delete({
      where: { id: session.user.id },
    });

    return NextResponse.json({
      deleted: true,
      message: "Sua conta e todos os seus dados foram excluídos definitivamente (LGPD).",
    });
  } catch (error) {
    console.error("Erro na exclusão LGPD:", error);
    return NextResponse.json({ error: "Erro ao excluir conta." }, { status: 500 });
  }
}
