"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Compass, Lock, Mail, AlertCircle, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const loginFormSchema = z.object({
  email: z.string().email("Digite um e-mail válido."),
  password: z.string().min(6, "A senha possui no mínimo 6 caracteres."),
});

type LoginFormValues = z.infer<typeof loginFormSchema>;

const DEMO_ACCOUNTS = [
  { label: "Admin Geral", email: "admin@bancodenegocios.com.br", role: "ADMIN" },
  { label: "Empresa (Hiram Tech)", email: "comercial@hiramtech.com.br", role: "EMPRESA" },
  { label: "Currículo (DeMolay)", email: "lucas.demolay@email.com", role: "CANDIDATO" },
  { label: "Currículo (Maçom)", email: "carlos.macom@email.com", role: "CANDIDATO" },
];

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "";
  const registered = searchParams.get("registrado") === "1";

  const [serverError, setServerError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(values: LoginFormValues) {
    setServerError(null);
    setLoading(true);
    try {
      const res = await signIn("credentials", {
        email: values.email,
        password: values.password,
        redirect: false,
      });

      if (res?.error) {
        setServerError("E-mail ou senha incorretos. Verifique suas credenciais.");
        setLoading(false);
        return;
      }

      if (callbackUrl) {
        router.push(callbackUrl);
      } else if (values.email.includes("admin@")) {
        router.push("/admin");
      } else {
        router.push("/");
      }
      router.refresh();
    } catch {
      setServerError("Erro de conexão ao autenticar. Tente novamente.");
      setLoading(false);
    }
  }

  function fillDemo(email: string) {
    setValue("email", email);
    setValue("password", "Senha@123");
  }

  return (
    <div className="min-h-[calc(100vh-140px)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0F2544] text-[#C9A227] shadow-md">
            <Compass className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold text-[#0F2544]">Acessar Banco de Negócios</h1>
          <p className="text-sm text-slate-600">
            Gerencie sua empresa, assinatura, banners ou currículo gratuito
          </p>
        </div>

        {registered && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-800 font-medium">
            Conta criada com sucesso! Faça login abaixo para acessar seu painel.
          </div>
        )}

        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">Login Institucional</CardTitle>
            <CardDescription>Informe seu e-mail e senha cadastrados</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {serverError && (
                <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{serverError}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="email">E-mail</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="voce@empresa.com.br"
                    className="pl-9"
                    {...register("email")}
                  />
                </div>
                {errors.email && (
                  <p className="text-xs text-red-600">{errors.email.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password">Senha</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    className="pl-9"
                    {...register("password")}
                  />
                </div>
                {errors.password && (
                  <p className="text-xs text-red-600">{errors.password.message}</p>
                )}
              </div>

              <Button type="submit" className="w-full" size="lg" disabled={loading}>
                {loading ? "Autenticando..." : "Entrar na Plataforma"}
              </Button>
            </form>

            <div className="mt-6 pt-5 border-t border-slate-100">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 mb-2.5">
                <Sparkles className="h-3.5 w-3.5 text-[#C9A227]" />
                <span>Acesso Rápido de Demonstração (Senha: Senha@123)</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {DEMO_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.email}
                    type="button"
                    onClick={() => fillDemo(acc.email)}
                    className="text-left rounded-lg border border-slate-200 px-2.5 py-2 text-xs hover:border-[#0F2544] hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <div className="font-semibold text-[#0F2544] truncate">{acc.label}</div>
                    <div className="text-[11px] text-slate-500 truncate">{acc.email}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5 text-center text-sm text-slate-600">
              Ainda não tem cadastro?{" "}
              <Link href="/cadastro" className="font-semibold text-[#0F2544] hover:underline">
                Criar conta agora
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function EntrarPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-sm text-slate-500">Carregando...</div>}>
      <LoginContent />
    </Suspense>
  );
}
