"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Compass, Lock, Mail, AlertCircle } from "lucide-react";
import { GoogleIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const loginFormSchema = z.object({
  email: z.string().email("Digite um e-mail válido."),
  password: z.string().min(6, "A senha possui no mínimo 6 caracteres."),
});

type LoginFormValues = z.infer<typeof loginFormSchema>;

const OAUTH_ERROR_MESSAGES: Record<string, string> = {
  OAuthSignin: "Não foi possível iniciar o login com Google. Verifique a configuração OAuth.",
  OAuthCallback: "Falha no retorno da autenticação Google. Tente novamente.",
  AccessDenied: "Acesso negado pela conta Google.",
  Configuration: "Login com Google ainda está pendente de credenciais (AUTH_GOOGLE_ID / AUTH_GOOGLE_SECRET).",
};

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "";
  const registered = searchParams.get("registrado") === "1";
  const oauthErrorKey = searchParams.get("error") || "";

  const [serverError, setServerError] = useState<string | null>(
    oauthErrorKey ? OAUTH_ERROR_MESSAGES[oauthErrorKey] || "Erro ao autenticar com Google." : null
  );
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const {
    register,
    handleSubmit,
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

  async function handleGoogleLogin() {
    setServerError(null);
    setGoogleLoading(true);
    try {
      await signIn("google", { callbackUrl: callbackUrl || "/" });
    } catch {
      setServerError("Não foi possível conectar ao Google. Tente novamente.");
      setGoogleLoading(false);
    }
  }

  return (
    <div className="min-h-[calc(100vh-180px)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-5">
        <div className="border-l-4 border-[#C9A227] pl-4 space-y-1">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
            <Compass className="h-4 w-4 text-[#0F2544]" />
            <span>Acesso Identificado</span>
          </div>
          <h1 className="text-2xl font-bold text-[#0F2544]">Entrar no Banco de Negócios</h1>
          <p className="text-sm text-slate-600">
            Acesse seu painel de empresa, currículo gratuito ou administração.
          </p>
        </div>

        {registered && (
          <div className="rounded-[4px] border border-emerald-700/30 bg-emerald-50 p-3.5 text-sm text-emerald-900 font-medium">
            Conta criada com sucesso. Informe suas credenciais abaixo para acessar o sistema.
          </div>
        )}

        <Card className="border-t-4 border-t-[#0F2544]">
          <CardHeader className="bg-[#F8FAFC]">
            <CardTitle className="text-base">Credenciais de Acesso</CardTitle>
            <CardDescription>Entre com sua conta Google ou e-mail e senha</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {serverError && (
              <div className="flex items-center gap-2 rounded-[4px] border border-red-700/30 bg-red-50 p-3 text-xs font-medium text-red-800">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{serverError}</span>
              </div>
            )}

            <Button
              type="button"
              variant="outline"
              size="lg"
              className="w-full border-slate-400 bg-white text-slate-800 hover:bg-slate-50"
              disabled={googleLoading || loading}
              onClick={handleGoogleLogin}
            >
              <GoogleIcon className="h-4 w-4" />
              <span>{googleLoading ? "Redirecionando para o Google..." : "Entrar com Conta Google"}</span>
            </Button>

            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-slate-200" />
              <span className="mx-3 shrink-0 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                ou acesse com e-mail e senha
              </span>
              <div className="flex-grow border-t border-slate-200" />
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email">E-mail</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <Input
                    id="email"
                    type="email"
                    autoComplete="username"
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
                    autoComplete="current-password"
                    className="pl-9"
                    {...register("password")}
                  />
                </div>
                {errors.password && (
                  <p className="text-xs text-red-600">{errors.password.message}</p>
                )}
              </div>

              <Button type="submit" className="w-full" size="lg" disabled={loading || googleLoading}>
                {loading ? "Autenticando..." : "Entrar na Plataforma"}
              </Button>
            </form>

            <div className="pt-4 border-t border-slate-200 text-center text-sm text-slate-600">
              Ainda não possui cadastro?{" "}
              <Link href="/cadastro" className="font-bold text-[#0F2544] hover:underline">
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
