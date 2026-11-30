import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { BusinessStatus } from "@prisma/client";
import { slugify } from "@/lib/utils";

const businessSchema = z.object({
  id: z.string().optional(),
  categoryId: z.string().min(1, "Selecione uma categoria."),
  name: z.string().min(2, "Informe o nome da empresa."),
  headline: z.string().max(180).optional().or(z.literal("")),
  description: z.string().min(15, "Descreva a empresa com pelo menos 15 caracteres."),
  servicesText: z.string().optional().or(z.literal("")),
  openingHours: z.string().max(140).optional().or(z.literal("")),
  logoUrl: z.string().optional().or(z.literal("")),
  coverUrl: z.string().optional().or(z.literal("")),
  phone: z.string().optional().or(z.literal("")),
  whatsapp: z.string().min(10, "Informe o WhatsApp com DDD."),
  instagram: z.string().optional().or(z.literal("")),
  website: z.string().optional().or(z.literal("")),
  city: z.string().min(2, "Informe a cidade."),
  state: z.string().length(2, "Selecione a UF."),
  address: z.string().optional().or(z.literal("")),
  loja: z.string().optional().or(z.literal("")),
  cim: z.string().optional().or(z.literal("")),
  galleryUrls: z.array(z.string()).optional(),
});

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user || (session.user.role !== "EMPRESA" && session.user.role !== "ADMIN")) {
      return NextResponse.json({ error: "Acesso negado." }, { status: 403 });
    }

    const body = await req.json();
    const parsed = businessSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Dados inválidos." },
        { status: 400 }
      );
    }

    const data = parsed.data;

    // Atualiza Loja e CIM do usuário caso informados
    if (data.loja !== undefined || data.cim !== undefined) {
      await prisma.user.update({
        where: { id: session.user.id },
        data: {
          loja: data.loja?.trim() || null,
          cim: data.cim?.trim() || null,
        },
      });
    }

    const existing = data.id
      ? await prisma.business.findUnique({ where: { id: data.id } })
      : await prisma.business.findFirst({ where: { userId: session.user.id } });

    if (existing) {
      if (existing.userId !== session.user.id && session.user.role !== "ADMIN") {
        return NextResponse.json({ error: "Você só pode editar sua própria empresa." }, { status: 403 });
      }

      const updated = await prisma.business.update({
        where: { id: existing.id },
        data: {
          categoryId: data.categoryId,
          name: data.name.trim(),
          headline: data.headline?.trim() || null,
          description: data.description.trim(),
          servicesText: data.servicesText?.trim() || null,
          openingHours: data.openingHours?.trim() || null,
          logoUrl: data.logoUrl?.trim() || null,
          coverUrl: data.coverUrl?.trim() || null,
          phone: data.phone?.trim() || null,
          whatsapp: data.whatsapp.trim(),
          instagram: data.instagram?.trim() || null,
          website: data.website?.trim() || null,
          city: data.city.trim(),
          state: data.state.toUpperCase(),
          address: data.address?.trim() || null,
        },
      });

      if (data.galleryUrls) {
        await prisma.businessImage.deleteMany({ where: { businessId: updated.id } });
        if (data.galleryUrls.length > 0) {
          await prisma.businessImage.createMany({
            data: data.galleryUrls
              .filter(Boolean)
              .map((url, idx) => ({ businessId: updated.id, url, sortOrder: idx + 1 })),
          });
        }
      }

      return NextResponse.json({ business: updated, message: "Perfil da empresa atualizado!" });
    }

    let slug = slugify(data.name);
    if (!slug) slug = `empresa-${Date.now()}`;
    const collision = await prisma.business.findUnique({ where: { slug } });
    if (collision) {
      slug = `${slug}-${Math.floor(1000 + Math.random() * 9000)}`;
    }

    const created = await prisma.business.create({
      data: {
        userId: session.user.id,
        categoryId: data.categoryId,
        name: data.name.trim(),
        slug,
        headline: data.headline?.trim() || null,
        description: data.description.trim(),
        servicesText: data.servicesText?.trim() || null,
        openingHours: data.openingHours?.trim() || null,
        logoUrl: data.logoUrl?.trim() || null,
        coverUrl: data.coverUrl?.trim() || null,
        phone: data.phone?.trim() || null,
        whatsapp: data.whatsapp.trim(),
        instagram: data.instagram?.trim() || null,
        website: data.website?.trim() || null,
        city: data.city.trim(),
        state: data.state.toUpperCase(),
        address: data.address?.trim() || null,
        status: BusinessStatus.PENDENTE_PAGAMENTO,
      },
    });

    if (data.galleryUrls && data.galleryUrls.length > 0) {
      await prisma.businessImage.createMany({
        data: data.galleryUrls
          .filter(Boolean)
          .map((url, idx) => ({ businessId: created.id, url, sortOrder: idx + 1 })),
      });
    }

    return NextResponse.json({ business: created, message: "Empresa cadastrada com sucesso!" }, { status: 201 });
  } catch (error) {
    console.error("Erro ao salvar empresa:", error);
    return NextResponse.json({ error: "Erro ao salvar dados da empresa." }, { status: 500 });
  }
}
