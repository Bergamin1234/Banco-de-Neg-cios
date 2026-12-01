"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { signOut, useSession } from "next-auth/react";
import {
  Building2,
  BriefcaseBusiness,
  FileUser,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  ShieldCheck,
  UserPlus,
  X,
  Compass,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function Header() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);

  const user = session?.user;

  const dashboardHref =
    user?.role === "ADMIN"
      ? "/admin"
      : user?.role === "EMPRESA"
        ? "/painel/empresa"
        : "/painel/curriculo";

  const dashboardLabel =
    user?.role === "ADMIN"
      ? "Painel Administrativo"
      : user?.role === "EMPRESA"
        ? "Painel da Empresa"
        : "Meu Currículo";

  const canBrowseTalents =
    user?.role === "ADMIN" ||
    user?.role === "EMPRESA" ||
    Boolean(user?.isVerifiedBrother) ||
    Boolean(user?.cim);

  const navLinks = [
    { href: "/", label: "Início" },
    { href: "/empresas", label: "Diretório de Empresas" },
    { href: "/vagas", label: "Vagas de Emprego" },
    ...(canBrowseTalents ? [{ href: "/curriculos", label: "Banco de Currículos" }] : []),
    { href: "/#planos", label: "Planos e Valores" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full bg-white border-b-2 border-[#0F2544]">
      {/* Barra Institucional Superior (Padrão Portal Oficial) */}
      <div className="bg-[#09172B] text-slate-200 text-xs border-b border-white/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 truncate">
            <span className="inline-block h-2 w-2 bg-[#C9A227]" />
            <span className="font-semibold tracking-wide uppercase text-[11px] text-white">
              Portal Institucional
            </span>
            <span className="hidden sm:inline text-slate-400">|</span>
            <span className="hidden sm:inline text-slate-300 truncate">
              Rede Fraterna de Negócios, Parcerias e Oportunidades Profissionais
            </span>
          </div>

          <div className="hidden md:flex items-center gap-3 text-[11px] font-medium text-slate-200 shrink-0">
            <Link href="/cadastro?tipo=CANDIDATO" className="hover:text-[#DFBE4B] transition-colors">
              Currículos Gratuitos
            </Link>
            <span className="text-slate-600">|</span>
            <Link href="/vagas" className="hover:text-[#DFBE4B] transition-colors">
              Mural de Vagas
            </Link>
            <span className="text-slate-600">|</span>
            <Link href="/#planos" className="text-[#DFBE4B] hover:underline">
              Anunciar Empresa
            </Link>
          </div>
        </div>
      </div>

      {/* Cabeçalho Principal */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3 shrink-0">
            <div className="flex h-10 w-10 items-center justify-center rounded-[4px] bg-[#0F2544] text-[#C9A227] border border-[#C9A227]/60">
              <Compass className="h-5 w-5" />
            </div>
            <div className="flex flex-col border-l border-slate-300 pl-3">
              <span className="text-base sm:text-lg font-bold tracking-tight text-[#0F2544] leading-none">
                Banco de Negócios
              </span>
              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mt-1">
                Diretório Empresarial & Carreiras
              </span>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center h-full">
            {navLinks.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "inline-flex items-center h-16 px-3.5 text-sm font-semibold border-b-2 transition-colors",
                    active
                      ? "border-[#C9A227] text-[#0F2544] bg-[#F4F6F9]/70"
                      : "border-transparent text-slate-700 hover:text-[#0F2544] hover:bg-slate-50"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="hidden md:flex items-center gap-2">
            {user ? (
              <>
                {user.role === "ADMIN" && (
                  <Button asChild variant="outline" size="sm">
                    <Link href="/painel/empresa">
                      <Building2 className="h-4 w-4" />
                      Anunciante
                    </Link>
                  </Button>
                )}
                <Button asChild variant="default" size="sm">
                  <Link href={dashboardHref}>
                    {user.role === "ADMIN" ? (
                      <ShieldCheck className="h-4 w-4 text-[#C9A227]" />
                    ) : (
                      <LayoutDashboard className="h-4 w-4 text-[#C9A227]" />
                    )}
                    {dashboardLabel}
                  </Link>
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => signOut({ callbackUrl: "/" })}
                  title="Sair da conta"
                >
                  <LogOut className="h-4 w-4" />
                  Sair
                </Button>
              </>
            ) : (
              <>
                <Button asChild variant="outline" size="sm">
                  <Link href="/entrar">
                    <LogIn className="h-4 w-4" />
                    Entrar
                  </Link>
                </Button>
                <Button asChild variant="default" size="sm">
                  <Link href="/cadastro">
                    <UserPlus className="h-4 w-4 text-[#C9A227]" />
                    Cadastrar-se
                  </Link>
                </Button>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="md:hidden inline-flex items-center justify-center rounded-[4px] border border-slate-300 p-2 text-[#0F2544] hover:bg-slate-100"
            aria-label="Abrir menu de navegação"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Menu Mobile */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-300 bg-white px-4 pt-3 pb-5 space-y-3">
          <div className="flex flex-col divide-y divide-slate-100 border border-slate-200 rounded-[4px]">
            <Link
              href="/empresas"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2.5 text-sm font-semibold text-[#0F2544] hover:bg-slate-50"
            >
              <Building2 className="h-4 w-4" />
              Diretório de Empresas
            </Link>
            <Link
              href="/vagas"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2.5 text-sm font-semibold text-[#0F2544] hover:bg-slate-50"
            >
              <BriefcaseBusiness className="h-4 w-4" />
              Vagas de Emprego Gratuitas
            </Link>
            {canBrowseTalents && (
              <Link
                href="/curriculos"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2.5 text-sm font-semibold text-[#0F2544] hover:bg-slate-50"
              >
                <FileUser className="h-4 w-4" />
                Banco de Currículos
              </Link>
            )}
            <Link
              href="/#planos"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2.5 text-sm font-semibold text-[#0F2544] hover:bg-slate-50"
            >
              Planos e Valores (R$ 20,00/mês)
            </Link>
          </div>

          <div className="flex flex-col gap-2">
            {user ? (
              <>
                <div className="px-1 text-xs text-slate-600">
                  Sessão ativa: <strong className="text-[#0F2544]">{user.name}</strong>
                </div>
                <Button asChild variant="default" className="w-full" onClick={() => setMobileOpen(false)}>
                  <Link href={dashboardHref}>
                    <LayoutDashboard className="h-4 w-4 text-[#C9A227]" />
                    {dashboardLabel}
                  </Link>
                </Button>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => {
                    setMobileOpen(false);
                    signOut({ callbackUrl: "/" });
                  }}
                >
                  <LogOut className="h-4 w-4" />
                  Encerrar Sessão
                </Button>
              </>
            ) : (
              <>
                <Button asChild variant="outline" className="w-full" onClick={() => setMobileOpen(false)}>
                  <Link href="/entrar">Entrar no Portal</Link>
                </Button>
                <Button asChild variant="default" className="w-full" onClick={() => setMobileOpen(false)}>
                  <Link href="/cadastro">Criar Conta / Cadastrar Currículo</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
