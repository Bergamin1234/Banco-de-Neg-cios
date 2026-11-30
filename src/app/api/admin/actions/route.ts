import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { BannerPosition, BannerStatus, BusinessStatus } from "@prisma/client";
import { slugify } from "@/lib/utils";

async function ensureAdmin() {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    return null;
  }
  return session.user;
}

const actionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("MODERATE_BUSINESS"),
    businessId: z.string().min(1),
    status: z.nativeEnum(BusinessStatus).optional(),
    featured: z.boolean().optional(),
    isVerifiedBrother: z.boolean().optional(),
  }),
  z.object({
    action: z.literal("UPSERT_CATEGORY"),
    id: z.string().optional(),
    name: z.string().min(2),
    icon: z.string().default("Building2"),
    sortOrder: z.number().int().default(0),
  }),
  z.object({
    action: z.literal("DELETE_CATEGORY"),
    id: z.string().min(1),
  }),
  z.object({
    action: z.literal("UPDATE_PLAN"),
    id: z.string().min(1),
    name: z.string().min(2),
    priceReais: z.number().positive(),
    graceDays: z.number().int().min(0).max(60),
    active: z.boolean(),
  }),
  z.object({
    action: z.literal("UPDATE_BANNER_FORMAT"),
    id: z.string().min(1),
    priceReais: z.number().positive(),
    active: z.boolean(),
  }),
  z.object({
    action: z.literal("CREATE_ADMIN_BANNER"),
    businessId: z.string().optional().or(z.literal("")),
    categoryId: z.string().optional().or(z.literal("")),
    title: z.string().min(4),
    subtitle: z.string().optional().or(z.literal("")),
    imageUrl: z.string().min(1),
    position: z.nativeEnum(BannerPosition),
    whatsappNumber: z.string().optional().or(z.literal("")),
    instagramHandle: z.string().optional().or(z.literal("")),
    targetUrl: z.string().optional().or(z.literal("")),
    daysValid: z.number().int().min(1).max(365).default(30),
  }),
  z.object({
    action: z.literal("UPDATE_BANNER_STATUS"),
    bannerId: z.string().min(1),
    status: z.nativeEnum(BannerStatus),
  }),
  z.object({
    action: z.literal("DELETE_BANNER"),
    bannerId: z.string().min(1),
  }),
]);

export async function POST(req: Request) {
  try {
    const admin = await ensureAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Acesso restrito a administradores." }, { status: 403 });
    }

    const json = await req.json();
    const parsed = actionSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Ação administrativa inválida." },
        { status: 400 }
      );
    }

    const payload = parsed.data;

    switch (payload.action) {
      case "MODERATE_BUSINESS": {
        const business = await prisma.business.update({
          where: { id: payload.businessId },
          data: {
            ...(payload.status ? { status: payload.status } : {}),
            ...(payload.featured !== undefined ? { featured: payload.featured } : {}),
          },
        });

        if (payload.isVerifiedBrother !== undefined) {
          await prisma.user.update({
            where: { id: business.userId },
            data: { isVerifiedBrother: payload.isVerifiedBrother },
          });
        }

        return NextResponse.json({ message: "Empresa atualizada com sucesso!" });
      }

      case "UPSERT_CATEGORY": {
        const slug = slugify(payload.name);
        if (payload.id) {
          await prisma.category.update({
            where: { id: payload.id },
            data: { name: payload.name.trim(), slug, icon: payload.icon, sortOrder: payload.sortOrder },
          });
          return NextResponse.json({ message: "Categoria atualizada!" });
        }
        await prisma.category.create({
          data: { name: payload.name.trim(), slug, icon: payload.icon, sortOrder: payload.sortOrder },
        });
        return NextResponse.json({ message: "Nova categoria criada!" });
      }

      case "DELETE_CATEGORY": {
        const count = await prisma.business.count({ where: { categoryId: payload.id } });
        if (count > 0) {
          return NextResponse.json(
            { error: "Não é possível remover uma categoria que possui empresas vinculadas." },
            { status: 400 }
          );
        }
        await prisma.category.delete({ where: { id: payload.id } });
        return NextResponse.json({ message: "Categoria removida!" });
      }

      case "UPDATE_PLAN": {
        await prisma.subscriptionPlan.update({
          where: { id: payload.id },
          data: {
            name: payload.name.trim(),
            priceCents: Math.round(payload.priceReais * 100),
            graceDays: payload.graceDays,
            active: payload.active,
          },
        });
        return NextResponse.json({ message: "Plano e carência atualizados com sucesso!" });
      }

      case "UPDATE_BANNER_FORMAT": {
        await prisma.bannerFormatConfig.update({
          where: { id: payload.id },
          data: {
            priceCents: Math.round(payload.priceReais * 100),
            active: payload.active,
          },
        });
        return NextResponse.json({ message: "Preço do formato de banner atualizado!" });
      }

      case "CREATE_ADMIN_BANNER": {
        const fmt = await prisma.bannerFormatConfig.findUnique({
          where: { position: payload.position },
        });
        const now = new Date();
        const endDate = new Date(now.getTime() + payload.daysValid * 24 * 60 * 60 * 1000);

        await prisma.promoBanner.create({
          data: {
            businessId: payload.businessId || null,
            categoryId: payload.categoryId || null,
            title: payload.title.trim(),
            subtitle: payload.subtitle?.trim() || null,
            imageUrl: payload.imageUrl.trim(),
            mobileImageUrl: payload.imageUrl.trim(),
            position: payload.position,
            priceCents: fmt?.priceCents ?? 0,
            whatsappNumber: payload.whatsappNumber?.trim() || null,
            instagramHandle: payload.instagramHandle?.trim() || null,
            targetUrl: payload.targetUrl?.trim() || null,
            startDate: now,
            endDate,
            status: BannerStatus.ATIVO,
          },
        });
        return NextResponse.json({ message: "Banner publicado diretamente pelo Admin!" });
      }

      case "UPDATE_BANNER_STATUS": {
        await prisma.promoBanner.update({
          where: { id: payload.bannerId },
          data: { status: payload.status },
        });
        return NextResponse.json({ message: "Status do banner atualizado!" });
      }

      case "DELETE_BANNER": {
        await prisma.promoBanner.delete({ where: { id: payload.bannerId } });
        return NextResponse.json({ message: "Banner excluído!" });
      }
    }
  } catch (error) {
    console.error("Erro na ação administrativa:", error);
    return NextResponse.json({ error: "Erro ao executar operação administrativa." }, { status: 500 });
  }
}
