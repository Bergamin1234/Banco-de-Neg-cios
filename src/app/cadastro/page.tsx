import { prisma } from "@/lib/prisma";
import { FALLBACK_CATEGORIES, hasDatabaseUrl } from "@/lib/demo-fallback";
import { RegisterForm } from "./register-form";

export const metadata = {
  title: "Criar Conta",
  description: "Cadastre sua empresa no diretório ou envie gratuitamente seu currículo.",
};

export default async function CadastroPage({
  searchParams,
}: {
  searchParams: Promise<{ tipo?: string }>;
}) {
  const params = await searchParams;
  const initialType = params.tipo === "CANDIDATO" ? "CANDIDATO" : "EMPRESA";

  const categories = hasDatabaseUrl()
    ? await prisma.category.findMany({
        select: { id: true, name: true },
        orderBy: { sortOrder: "asc" },
      })
    : FALLBACK_CATEGORIES.map((c) => ({ id: c.id, name: c.name }));

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8">
      <RegisterForm categories={categories} initialType={initialType} />
    </div>
  );
}
