import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { BusinessStatus, UserRole } from "@prisma/client";
import { slugify } from "@/lib/utils";

const registerSchema = z.object({
  name: z.string().min(3, "Informe seu nome completo."),
  email: z.string().email("Informe um e-mail válido."),
  password: z.string().min(6, "A senha deve ter no mínimo 6 caracteres."),
  accountType: z.enum(["EMPRESA", "CANDIDATO"]),
  phone: z.string().min(10, "Informe um telefone/WhatsApp com DDD.").optional().or(z.literal("")),
  loja: z.string().max(120).optional().or(z.literal("")),
  cim: z.string().max(40).optional().or(z.literal("")),
  businessName: z.string().max(140).optional().or(z.literal("")),
  categoryId: z.string().optional().or(z.literal("")),
  city: z.string().max(80).optional().or(z.literal("")),
  state: z.string().max(2).optional().or(z.literal("")),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Dados inválidos no cadastro." },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const email = data.email.toLowerCase().trim();

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "Já existe uma conta cadastrada com este e-mail." },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(data.password, 10);
    const role = data.accountType === "EMPRESA" ? UserRole.EMPRESA : UserRole.CANDIDATO;

    const user = await prisma.user.create({
      data: {
        name: data.name.trim(),
        email,
        passwordHash,
        role,
        phone: data.phone?.trim() || null,
        loja: data.loja?.trim() || null,
        cim: data.cim?.trim() || null,
        isVerifiedBrother: false,
      },
    });

    if (role === UserRole.EMPRESA && data.businessName?.trim()) {
      const defaultCategory =
        (data.categoryId
          ? await prisma.category.findUnique({ where: { id: data.categoryId } })
          : null) ?? (await prisma.category.findFirst({ orderBy: { sortOrder: "asc" } }));

      if (defaultCategory) {
        let baseSlug = slugify(data.businessName);
        if (!baseSlug) baseSlug = `empresa-${Date.now()}`;
        const slugExists = await prisma.business.findUnique({ where: { slug: baseSlug } });
        if (slugExists) {
          baseSlug = `${baseSlug}-${Math.floor(1000 + Math.random() * 9000)}`;
        }

        await prisma.business.create({
          data: {
            userId: user.id,
            categoryId: defaultCategory.id,
            name: data.businessName.trim(),
            slug: baseSlug,
            description: `Conheça os produtos e serviços de ${data.businessName.trim()}.`,
            whatsapp: data.phone?.trim() || "11999999999",
            city: data.city?.trim() || "São Paulo",
            state: (data.state?.trim() || "SP").toUpperCase(),
            status: BusinessStatus.PENDENTE_PAGAMENTO,
          },
        });
      }
    }

    return NextResponse.json(
      {
        message: "Conta criada com sucesso!",
        user: { id: user.id, email: user.email, role: user.role },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Erro no registro:", error);
    return NextResponse.json(
      { error: "Erro interno ao criar conta. Tente novamente." },
      { status: 500 }
    );
  }
}
