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
      ? "Painel Admin"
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
    { href: "/empresas", label: "Empresas" },
    { href: "/vagas", label: "Vagas Gratuitas" },
    ...(canBrowseTalents ? [{ href: "/curriculos", label: "Banco de Talentos" }] : []),
    { href: "/#planos", label: "Anuncie (R$ 20/mês)" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      {/* Top Institutional Bar */}
      <div className="bg-[#0F2544] text-slate-200 text-xs py-1.5 px-4">
        <div className="mx-auto max-w-7xl flex items-center justify-between gap-2">
          <span className="truncate font-medium">
            Rede Fraterna de Negócios, Parcerias e Oportunidades Profissionais
          </span>
          <div className="hidden sm:flex items-center gap-4 text-[#DFBE4B] font-medium">
            <Link href="/painel/curriculo" className="hover:underline">
              Currículos 100% Gratuitos (Maçom • DeMolay • FDJ • Comunidade)
            </Link>
          </div>
        </div>
      </div>

      {/* Main Nav */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F2544] text-[#C9A227] shadow-xs border border-[#C9A227]/40">
              <Compass className="h-5 w-5" />
            </div>
            <div className="flex flex-col">
              <span className="text-base sm:text-lg font-bold tracking-tight text-[#0F2544] leading-none">
                Banco de Negócios
              </span>
              <span className="text-[11px] font-medium text-[#9A7A15] tracking-wide">
                DIRETÓRIO & CARREIRAS
              </span>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "px-3.5 py-2 rounded-lg text-sm font-medium transition-colors",
                    active
                      ? "bg-[#0F2544]/8 text-[#0F2544] font-semibold"
                      : "text-slate-600 hover:text-[#0F2544] hover:bg-slate-100"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="hidden md:flex items-center gap-2.5">
            {user ? (
              <>
                {user.role === "ADMIN" && (
                  <Button asChild variant="outline" size="sm">
                    <Link href="/painel/empresa">
                      <Building2 className="h-4 w-4" />
                      Área Anunciante
                    </Link>
                  </Button>
                )}
                <Button asChild variant="gold" size="sm">
                  <Link href={dashboardHref}>
                    {user.role === "ADMIN" ? (
                      <ShieldCheck className="h-4 w-4" />
                    ) : (
                      <LayoutDashboard className="h-4 w-4" />
                    )}
                    {dashboardLabel}
                  </Link>
                </Button>
                <Button
                  variant="ghost"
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
                <Button asChild variant="ghost" size="sm">
                  <Link href="/entrar">
                    <LogIn className="h-4 w-4" />
                    Entrar
                  </Link>
                </Button>
                <Button asChild variant="gold" size="sm">
                  <Link href="/cadastro">
                    <UserPlus className="h-4 w-4" />
                    Anunciar / Cadastrar CV
                  </Link>
                </Button>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="md:hidden inline-flex items-center justify-center rounded-lg p-2 text-[#0F2544] hover:bg-slate-100"
            aria-label="Abrir menu de navegação"
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-5 space-y-3 shadow-lg">
          <div className="flex flex-col space-y-1">
            <Link
              href="/empresas"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              <Building2 className="h-4 w-4 text-[#0F2544]" />
              Diretório de Empresas
            </Link>
            <Link
              href="/vagas"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              <BriefcaseBusiness className="h-4 w-4 text-[#0F2544]" />
              Mural de Vagas Gratuitas
            </Link>
            {canBrowseTalents && (
              <Link
                href="/curriculos"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                <FileUser className="h-4 w-4 text-[#0F2544]" />
                Banco de Currículos
              </Link>
            )}
            <Link
              href="/#planos"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Planos para Empresas (R$ 20/mês)
            </Link>
          </div>

          <div className="border-t border-slate-100 pt-3 flex flex-col gap-2">
            {user ? (
              <>
                <div className="px-2 pb-1 text-xs text-slate-500">
                  Conectado como <strong className="text-slate-800">{user.name}</strong>
                </div>
                <Button asChild variant="gold" className="w-full" onClick={() => setMobileOpen(false)}>
                  <Link href={dashboardHref}>
                    <LayoutDashboard className="h-4 w-4" />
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
                  Sair da Conta
                </Button>
              </>
            ) : (
              <>
                <Button asChild variant="outline" className="w-full" onClick={() => setMobileOpen(false)}>
                  <Link href="/entrar">Entrar na Conta</Link>
                </Button>
                <Button asChild variant="gold" className="w-full" onClick={() => setMobileOpen(false)}>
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
