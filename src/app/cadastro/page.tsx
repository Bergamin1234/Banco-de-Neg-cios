import { prisma } from "@/lib/prisma";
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

  const categories = await prisma.category.findMany({
    select: { id: true, name: true },
    orderBy: { sortOrder: "asc" },
  });

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8">
      <RegisterForm categories={categories} initialType={initialType} />
    </div>
  );
}
