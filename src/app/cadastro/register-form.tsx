"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Building2, FileUser, AlertCircle, CheckCircle2 } from "lucide-react";
import { GoogleIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BRAZILIAN_STATES } from "@/lib/constants";

const registerFormSchema = z.object({
  accountType: z.enum(["EMPRESA", "CANDIDATO"]),
  name: z.string().min(3, "Informe seu nome completo."),
  email: z.string().email("Informe um e-mail válido."),
  password: z.string().min(6, "A senha deve ter pelo menos 6 caracteres."),
  phone: z.string().min(10, "Informe seu WhatsApp com DDD."),
  loja: z.string().optional(),
  cim: z.string().optional(),
  businessName: z.string().optional(),
  categoryId: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
});

type RegisterFormValues = z.infer<typeof registerFormSchema>;

interface CategoryOption {
  id: string;
  name: string;
}

export function RegisterForm({
  categories,
  initialType = "EMPRESA",
}: {
  categories: CategoryOption[];
  initialType?: "EMPRESA" | "CANDIDATO";
}) {
  const router = useRouter();
  const [accountType, setAccountType] = useState<"EMPRESA" | "CANDIDATO">(initialType);
  const [serverError, setServerError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerFormSchema),
    defaultValues: {
      accountType: initialType,
      name: "",
      email: "",
      password: "",
      phone: "",
      loja: "",
      cim: "",
      businessName: "",
      categoryId: categories[0]?.id ?? "",
      city: "",
      state: "SP",
    },
  });

  function switchType(type: "EMPRESA" | "CANDIDATO") {
    setAccountType(type);
    setValue("accountType", type);
  }

  async function onSubmit(values: RegisterFormValues) {
    setServerError(null);
    setLoading(true);
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, accountType }),
      });

      const data = await response.json();
      if (!response.ok) {
        setServerError(data.error || "Não foi possível concluir o cadastro.");
        setLoading(false);
        return;
      }

      const loginRes = await signIn("credentials", {
        email: values.email,
        password: values.password,
        redirect: false,
      });

      if (loginRes?.error) {
        router.push("/entrar?registrado=1");
        return;
      }

      router.push(accountType === "EMPRESA" ? "/painel/empresa" : "/painel/curriculo");
      router.refresh();
    } catch {
      setServerError("Erro de comunicação com o servidor.");
      setLoading(false);
    }
  }

  return (
    <Card className="w-full max-w-2xl mx-auto border-t-4 border-t-[#0F2544]">
      <CardHeader>
        <CardTitle className="text-lg">Cadastro no Portal Banco de Negócios</CardTitle>
        <CardDescription>
          Selecione o perfil de acesso desejado para iniciar
        </CardDescription>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3">
          <button
            type="button"
            onClick={() => switchType("EMPRESA")}
            className={`flex items-start gap-3 rounded-[4px] border p-3.5 text-left transition-colors cursor-pointer ${
              accountType === "EMPRESA"
                ? "border-[#0F2544] border-l-4 bg-[#EEF2F6]/80"
                : "border-slate-300 hover:bg-slate-50"
            }`}
          >
            <Building2 className="h-5 w-5 text-[#0F2544] shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-sm text-[#0F2544]">
                Irmão Empreendedor / Empresa
              </div>
              <div className="text-xs text-slate-600 mt-0.5">
                Planos de R$ 20,00/mês ou R$ 200,00/ano, banners e vagas gratuitas.
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => switchType("CANDIDATO")}
            className={`flex items-start gap-3 rounded-[4px] border p-3.5 text-left transition-colors cursor-pointer ${
              accountType === "CANDIDATO"
                ? "border-[#0F2544] border-l-4 bg-[#EEF2F6]/80"
                : "border-slate-300 hover:bg-slate-50"
            }`}
          >
            <FileUser className="h-5 w-5 text-[#0F766E] shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-sm text-[#0F2544]">
                Candidato / Currículo (Gratuito)
              </div>
              <div className="text-xs text-slate-600 mt-0.5">
                Para Maçons, DeMolays, Filhas de Jó (FDJ) e Comunidade em Geral.
              </div>
            </div>
          </button>
        </div>
      </CardHeader>

      <CardContent>
        <div className="mb-5 space-y-3">
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="w-full border-slate-400 bg-white text-slate-800 hover:bg-slate-50"
            onClick={() => signIn("google", { callbackUrl: accountType === "EMPRESA" ? "/painel/empresa" : "/painel/curriculo" })}
          >
            <GoogleIcon className="h-4 w-4" />
            <span>Continuar com Conta Google</span>
          </Button>
          <div className="relative flex items-center">
            <div className="flex-grow border-t border-slate-200" />
            <span className="mx-3 shrink-0 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              ou preencha o formulário abaixo
            </span>
            <div className="flex-grow border-t border-slate-200" />
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {serverError && (
            <div className="flex items-center gap-2 rounded-[4px] border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{serverError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="name">Nome Completo *</Label>
              <Input id="name" placeholder="Seu nome completo" {...register("name")} />
              {errors.name && <p className="text-xs text-red-600">{errors.name.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="phone">Telefone / WhatsApp com DDD *</Label>
              <Input id="phone" placeholder="(11) 99999-9999" {...register("phone")} />
              {errors.phone && <p className="text-xs text-red-600">{errors.phone.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">E-mail *</Label>
              <Input id="email" type="email" placeholder="seu@email.com.br" {...register("email")} />
              {errors.email && <p className="text-xs text-red-600">{errors.email.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password">Criar Senha *</Label>
              <Input id="password" type="password" placeholder="Mínimo 6 caracteres" {...register("password")} />
              {errors.password && <p className="text-xs text-red-600">{errors.password.message}</p>}
            </div>
          </div>

          {/* Dados Fraternos (obrigatórios/validáveis para anunciante ou opcionais para Irmão candidato) */}
          <div className="rounded-[4px] border border-slate-200 bg-slate-50/70 p-4 space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#0F2544]">
              {accountType === "EMPRESA"
                ? "Identificação Fraterna (Para Validação Administrativa)"
                : "Identificação de Loja / Capítulo / Bethel (Opcional)"}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="loja">Loja / Capítulo / Bethel</Label>
                <Input
                  id="loja"
                  placeholder="Ex.: ARLS Acácia nº 42"
                  {...register("loja")}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cim">CIM (Opcional / Validável)</Label>
                <Input id="cim" placeholder="Número do CIM" {...register("cim")} />
              </div>
            </div>
          </div>

          {accountType === "EMPRESA" && (
            <div className="rounded-[4px] border border-[#C9A227]/40 bg-[#C9A227]/5 p-4 space-y-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#0F2544]">
                <CheckCircle2 className="h-4 w-4 text-[#C9A227]" />
                <span>Pré-Cadastro Rápido da Empresa</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="businessName">Nome da Empresa / Escritório</Label>
                  <Input
                    id="businessName"
                    placeholder="Ex.: Silva Consultoria Empresarial"
                    {...register("businessName")}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="categoryId">Categoria Principal</Label>
                  <select
                    id="categoryId"
                    className="flex h-10 w-full rounded-[4px] border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2544]"
                    {...register("categoryId")}
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <div className="col-span-2 space-y-1.5">
                  <Label htmlFor="city">Cidade</Label>
                  <Input id="city" placeholder="Ex.: São Paulo" {...register("city")} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="state">UF</Label>
                  <select
                    id="state"
                    className="flex h-10 w-full rounded-[4px] border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                    {...register("state")}
                  >
                    {BRAZILIAN_STATES.map((uf) => (
                      <option key={uf} value={uf}>
                        {uf}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          <Button type="submit" variant="gold" size="lg" className="w-full" disabled={loading}>
            {loading
              ? "Criando sua conta..."
              : accountType === "EMPRESA"
                ? "Criar Conta de Anunciante e Acessar Painel"
                : "Criar Conta Gratuita e Preencher Currículo"}
          </Button>

          <p className="text-center text-sm text-slate-600 pt-2">
            Já possui uma conta?{" "}
            <Link href="/entrar" className="font-semibold text-[#0F2544] hover:underline">
              Entrar agora
            </Link>
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
