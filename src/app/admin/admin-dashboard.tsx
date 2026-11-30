"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Building2,
  CheckCircle2,
  CreditCard,
  Download,
  FileUser,
  FolderKanban,
  Megaphone,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
  TrendingUp,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AFFILIATION_CONFIG,
  BANNER_POSITION_LABELS,
  BANNER_STATUS_CONFIG,
  BUSINESS_STATUS_CONFIG,
} from "@/lib/constants";
import { formatCentsBRL, formatDateBR } from "@/lib/utils";
import { SocialCardGenerator } from "@/components/social-card-generator";
import type {
  BannerPosition,
  BannerStatus,
  BusinessStatus,
  ResumeAffiliation,
  SubscriptionStatus,
} from "@prisma/client";

interface AdminDashboardProps {
  kpis: {
    activeBusinesses: number;
    pendingBusinesses: number;
    mrrCents: number;
    bannerRevenueCents: number;
    totalWhatsappClicks: number;
    totalInstagramClicks: number;
    totalBannerClicks: number;
    resumesByAffiliation: Record<ResumeAffiliation, number>;
  };
  businesses: {
    id: string;
    name: string;
    slug: string;
    headline: string | null;
    city: string;
    state: string;
    whatsapp: string;
    instagram: string | null;
    logoUrl: string | null;
    status: BusinessStatus;
    featured: boolean;
    viewsCount: number;
    whatsappClicks: number;
    instagramClicks: number;
    categoryName: string;
    ownerName: string;
    ownerEmail: string;
    loja: string | null;
    cim: string | null;
    isVerifiedBrother: boolean;
  }[];
  categories: {
    id: string;
    name: string;
    slug: string;
    icon: string;
    sortOrder: number;
    businessesCount: number;
  }[];
  plans: {
    id: string;
    name: string;
    code: string;
    priceCents: number;
    interval: string;
    graceDays: number;
    active: boolean;
  }[];
  bannerFormats: {
    id: string;
    position: BannerPosition;
    name: string;
    dimensionsLabel: string;
    priceCents: number;
    active: boolean;
  }[];
  banners: {
    id: string;
    title: string;
    position: BannerPosition;
    priceCents: number;
    status: BannerStatus;
    startDate: string;
    endDate: string;
    viewsCount: number;
    clicksCount: number;
    businessName: string | null;
  }[];
  subscriptionsReport: {
    id: string;
    businessName: string;
    ownerName: string;
    planName: string;
    priceCents: number;
    status: SubscriptionStatus;
    businessStatus: BusinessStatus;
    currentPeriodEnd: string | null;
    graceEndsAt: string | null;
  }[];
}

export function AdminDashboard({
  kpis,
  businesses,
  categories,
  plans,
  bannerFormats,
  banners,
  subscriptionsReport,
}: AdminDashboardProps) {
  const router = useRouter();
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  // Nova Categoria
  const [newCat, setNewCat] = useState({ name: "", icon: "Building2", sortOrder: categories.length + 1 });

  // Novo Banner Admin
  const [adminBanner, setAdminBanner] = useState({
    businessId: businesses[0]?.id ?? "",
    categoryId: categories[0]?.id ?? "",
    position: "HERO_CAROUSEL" as BannerPosition,
    title: "",
    subtitle: "",
    imageUrl: "/seed/banner-hero-1.svg",
    whatsappNumber: "",
    instagramHandle: "",
    daysValid: 30,
  });

  // Edição local de planos e formatos
  const [planEdits, setPlanEdits] = useState<
    Record<string, { name: string; priceReais: string; graceDays: string; active: boolean }>
  >(() =>
    Object.fromEntries(
      plans.map((p) => [
        p.id,
        {
          name: p.name,
          priceReais: (p.priceCents / 100).toFixed(2),
          graceDays: String(p.graceDays),
          active: p.active,
        },
      ])
    )
  );

  const [formatEdits, setFormatEdits] = useState<
    Record<string, { priceReais: string; active: boolean }>
  >(() =>
    Object.fromEntries(
      bannerFormats.map((f) => [
        f.id,
        { priceReais: (f.priceCents / 100).toFixed(2), active: f.active },
      ])
    )
  );

  async function runAdminAction(body: Record<string, unknown>) {
    setLoading(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/actions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "err", text: data.error || "Falha na operação." });
        return false;
      }
      setFeedback({ type: "ok", text: data.message || "Operação concluída!" });
      router.refresh();
      return true;
    } finally {
      setLoading(false);
    }
  }

  async function uploadBannerFile(file: File) {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("kind", "image");
    fd.append("folder", "banners");
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok && data.url) {
      setAdminBanner((prev) => ({ ...prev, imageUrl: data.url }));
    }
  }

  const filteredSubscriptions =
    statusFilter === "ALL"
      ? subscriptionsReport
      : subscriptionsReport.filter((s) => s.status === statusFilter);

  const totalSocialClicks =
    kpis.totalWhatsappClicks + kpis.totalInstagramClicks + kpis.totalBannerClicks;

  const firstBusinessForCard = businesses[0] ?? {
    id: "default",
    name: "Banco de Negócios",
    categoryName: "Institucional",
    headline: "Fortalecendo negócios entre Irmãos em todo o Brasil.",
    whatsapp: "11999990000",
    instagram: "@bancodenegocios",
    city: "São Paulo",
    state: "SP",
    logoUrl: null,
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#8A6D14] bg-[#C9A227]/15 px-3 py-1 rounded-full mb-2">
            <ShieldCheck className="h-3.5 w-3.5" />
            Administração Geral
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F2544]">
            Painel Administrativo & Relatórios
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Gestão financeira (MRR), aprovação de Irmãos e empresas, banners promocionais e métricas.
          </p>
        </div>

        <Button asChild variant="gold">
          <a href="/api/admin/export-csv" download>
            <Download className="h-4 w-4" />
            Exportar Relatório Financeiro (CSV)
          </a>
        </Button>
      </div>

      {feedback && (
        <div
          className={`rounded-xl border p-4 text-sm font-medium ${
            feedback.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* KPIs Executivos */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-5 space-y-1">
            <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-500">
              <span>Empresas Ativas</span>
              <Building2 className="h-4 w-4 text-[#0F2544]" />
            </div>
            <div className="text-3xl font-extrabold text-[#0F2544]">{kpis.activeBusinesses}</div>
            <div className="text-xs text-amber-700 font-medium">
              {kpis.pendingBusinesses} aguardando aprovação/pagamento
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 space-y-1">
            <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-500">
              <span>MRR (Assinaturas)</span>
              <TrendingUp className="h-4 w-4 text-emerald-600" />
            </div>
            <div className="text-3xl font-extrabold text-emerald-700">
              {formatCentsBRL(kpis.mrrCents)}
            </div>
            <div className="text-xs text-slate-500">Receita recorrente mensalizada</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 space-y-1">
            <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-500">
              <span>Receita de Banners</span>
              <Megaphone className="h-4 w-4 text-[#C9A227]" />
            </div>
            <div className="text-3xl font-extrabold text-[#0F2544]">
              {formatCentsBRL(kpis.bannerRevenueCents)}
            </div>
            <div className="text-xs text-slate-500">Mídia promocional contratada</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 space-y-1">
            <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-500">
              <span>Cliques WhatsApp & IG</span>
              <MessageCircle className="h-4 w-4 text-emerald-600" />
            </div>
            <div className="text-3xl font-extrabold text-[#0F2544]">{totalSocialClicks}</div>
            <div className="text-xs text-slate-500">
              WA: {kpis.totalWhatsappClicks} • IG: {kpis.totalInstagramClicks} • Banners:{" "}
              {kpis.totalBannerClicks}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* KPIs de Currículos por Vínculo */}
      <Card>
        <CardContent className="p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <FileUser className="h-5 w-5 text-[#0F2544]" />
              <span className="font-bold text-sm text-[#0F2544]">
                Currículos Gratuitos por Vínculo Institucional:
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {(Object.keys(AFFILIATION_CONFIG) as ResumeAffiliation[]).map((key) => {
                const cfg = AFFILIATION_CONFIG[key];
                return (
                  <div
                    key={key}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-3.5 py-2"
                  >
                    <Badge variant={cfg.badgeVariant}>{cfg.shortLabel}</Badge>
                    <span className="text-lg font-extrabold text-[#0F2544]">
                      {kpis.resumesByAffiliation[key] ?? 0}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Abas de Gestão Administrativa */}
      <Tabs defaultValue="empresas" className="space-y-6">
        <TabsList className="flex flex-wrap h-auto gap-1 w-full justify-start p-1.5">
          <TabsTrigger value="empresas">
            <Building2 className="h-4 w-4 mr-1.5" />
            Moderação de Empresas ({businesses.length})
          </TabsTrigger>
          <TabsTrigger value="banners">
            <Megaphone className="h-4 w-4 mr-1.5" />
            Banners & Preços ({banners.length})
          </TabsTrigger>
          <TabsTrigger value="planos">
            <FolderKanban className="h-4 w-4 mr-1.5" />
            Planos & Categorias
          </TabsTrigger>
          <TabsTrigger value="financeiro">
            <CreditCard className="h-4 w-4 mr-1.5" />
            Relatório Financeiro
          </TabsTrigger>
          <TabsTrigger value="social">
            <Sparkles className="h-4 w-4 mr-1.5" />
            Gerador de Artes Sociais
          </TabsTrigger>
        </TabsList>

        {/* ABA 1: MODERAÇÃO DE EMPRESAS E IRMÃOS */}
        <TabsContent value="empresas">
          <Card>
            <CardHeader>
              <CardTitle>Aprovação de Empresas e Validação de Irmãos (Loja / CIM)</CardTitle>
              <CardDescription>
                Aprove anúncios em análise, valide o vínculo maçônico do anunciante e gerencie destaques.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Empresa</TableHead>
                    <TableHead>Responsável / Loja & CIM</TableHead>
                    <TableHead>Métricas</TableHead>
                    <TableHead>Status Atual</TableHead>
                    <TableHead>Ações Administrativas</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {businesses.map((b) => {
                    const st = BUSINESS_STATUS_CONFIG[b.status];
                    return (
                      <TableRow key={b.id}>
                        <TableCell>
                          <Link
                            href={`/empresas/${b.slug}`}
                            className="font-bold text-[#0F2544] hover:underline"
                          >
                            {b.name}
                          </Link>
                          <div className="text-xs text-slate-500">
                            {b.categoryName} • {b.city}/{b.state}
                          </div>
                        </TableCell>

                        <TableCell>
                          <div className="font-medium text-sm">{b.ownerName}</div>
                          <div className="text-xs text-slate-500">
                            {b.loja || "Loja não informada"} {b.cim ? `• CIM ${b.cim}` : ""}
                          </div>
                          <div className="mt-1">
                            {b.isVerifiedBrother ? (
                              <Badge variant="success" className="text-[10px]">
                                Irmão Verificado
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="text-[10px]">
                                Não Verificado
                              </Badge>
                            )}
                          </div>
                        </TableCell>

                        <TableCell className="text-xs text-slate-600">
                          <div>{b.viewsCount} visitas</div>
                          <div>
                            {b.whatsappClicks} WA • {b.instagramClicks} IG
                          </div>
                        </TableCell>

                        <TableCell>
                          <Badge variant={st.variant}>{st.label}</Badge>
                        </TableCell>

                        <TableCell>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <select
                              value={b.status}
                              disabled={loading}
                              onChange={(e) =>
                                runAdminAction({
                                  action: "MODERATE_BUSINESS",
                                  businessId: b.id,
                                  status: e.target.value as BusinessStatus,
                                })
                              }
                              className="h-8 rounded-md border border-slate-300 bg-white px-2 text-xs"
                            >
                              {Object.entries(BUSINESS_STATUS_CONFIG).map(([k, cfg]) => (
                                <option key={k} value={k}>
                                  {cfg.label}
                                </option>
                              ))}
                            </select>

                            <Button
                              size="sm"
                              variant={b.isVerifiedBrother ? "outline" : "default"}
                              disabled={loading}
                              onClick={() =>
                                runAdminAction({
                                  action: "MODERATE_BUSINESS",
                                  businessId: b.id,
                                  isVerifiedBrother: !b.isVerifiedBrother,
                                })
                              }
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              {b.isVerifiedBrother ? "Remover Selo" : "Validar Irmão"}
                            </Button>

                            <Button
                              size="sm"
                              variant={b.featured ? "gold" : "outline"}
                              disabled={loading}
                              onClick={() =>
                                runAdminAction({
                                  action: "MODERATE_BUSINESS",
                                  businessId: b.id,
                                  featured: !b.featured,
                                })
                              }
                              title="Alternar Destaque na Home"
                            >
                              <Star className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ABA 2: BANNERS PROMOCIONAIS & PREÇOS MENSAIS */}
        <TabsContent value="banners" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Preços Editáveis por Posição */}
            <Card className="lg:col-span-5">
              <CardHeader>
                <CardTitle className="text-lg">Preços Mensais por Posição</CardTitle>
                <CardDescription>
                  Configure os valores cobrados em cada espaço de banner.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {bannerFormats.map((fmt) => {
                  const edit = formatEdits[fmt.id];
                  return (
                    <div
                      key={fmt.id}
                      className="rounded-xl border border-slate-200 p-3.5 space-y-2.5"
                    >
                      <div className="font-semibold text-sm text-[#0F2544]">{fmt.name}</div>
                      <div className="flex items-center gap-2">
                        <div className="flex-1">
                          <Label className="text-xs">Preço Mensal (R$)</Label>
                          <Input
                            type="number"
                            step="0.01"
                            value={edit?.priceReais ?? "0"}
                            onChange={(e) =>
                              setFormatEdits((prev) => ({
                                ...prev,
                                [fmt.id]: { ...prev[fmt.id], priceReais: e.target.value },
                              }))
                            }
                          />
                        </div>
                        <Button
                          size="sm"
                          className="mt-5"
                          disabled={loading}
                          onClick={() =>
                            runAdminAction({
                              action: "UPDATE_BANNER_FORMAT",
                              id: fmt.id,
                              priceReais: Number(edit.priceReais),
                              active: edit.active,
                            })
                          }
                        >
                          Salvar
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>

            {/* Publicar Novo Banner Diretamente */}
            <Card className="lg:col-span-7">
              <CardHeader>
                <CardTitle className="text-lg">Publicar Banner Promocional</CardTitle>
                <CardDescription>
                  Cadastre banners de empresas ou parceiros institucionais aprovados.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label>Posição</Label>
                    <select
                      value={adminBanner.position}
                      onChange={(e) =>
                        setAdminBanner({
                          ...adminBanner,
                          position: e.target.value as BannerPosition,
                        })
                      }
                      className="flex h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                    >
                      {Object.entries(BANNER_POSITION_LABELS).map(([k, label]) => (
                        <option key={k} value={k}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <Label>Vigência (dias)</Label>
                    <Input
                      type="number"
                      value={adminBanner.daysValid}
                      onChange={(e) =>
                        setAdminBanner({ ...adminBanner, daysValid: Number(e.target.value) || 30 })
                      }
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <Label>Título da Campanha *</Label>
                  <Input
                    value={adminBanner.title}
                    onChange={(e) => setAdminBanner({ ...adminBanner, title: e.target.value })}
                    placeholder="Título da promoção em destaque"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label>WhatsApp Destino</Label>
                    <Input
                      value={adminBanner.whatsappNumber}
                      onChange={(e) =>
                        setAdminBanner({ ...adminBanner, whatsappNumber: e.target.value })
                      }
                      placeholder="11999999999"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Instagram (@usuario)</Label>
                    <Input
                      value={adminBanner.instagramHandle}
                      onChange={(e) =>
                        setAdminBanner({ ...adminBanner, instagramHandle: e.target.value })
                      }
                      placeholder="@parceiro"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 pt-1">
                  <label className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium cursor-pointer hover:bg-slate-50">
                    <Upload className="h-4 w-4" />
                    <span>Enviar Imagem do Banner</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) uploadBannerFile(f);
                      }}
                    />
                  </label>

                  <Button
                    variant="gold"
                    disabled={loading || !adminBanner.title}
                    onClick={async () => {
                      const ok = await runAdminAction({
                        action: "CREATE_ADMIN_BANNER",
                        ...adminBanner,
                      });
                      if (ok) setAdminBanner((prev) => ({ ...prev, title: "" }));
                    }}
                  >
                    Publicar Banner Ativo
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Todos os Banners Cadastrados</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Título</TableHead>
                    <TableHead>Posição</TableHead>
                    <TableHead>Vigência</TableHead>
                    <TableHead>Views / Cliques (CTR)</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {banners.map((b) => {
                    const ctr =
                      b.viewsCount > 0 ? ((b.clicksCount / b.viewsCount) * 100).toFixed(1) : "0.0";
                    return (
                      <TableRow key={b.id}>
                        <TableCell>
                          <div className="font-semibold text-[#0F2544]">{b.title}</div>
                          <div className="text-xs text-slate-500">
                            {b.businessName || "Parceiro Institucional"}
                          </div>
                        </TableCell>
                        <TableCell className="text-xs">
                          {BANNER_POSITION_LABELS[b.position]}
                        </TableCell>
                        <TableCell className="text-xs">
                          {formatDateBR(b.startDate)} — {formatDateBR(b.endDate)}
                        </TableCell>
                        <TableCell className="text-xs">
                          {b.viewsCount} views • <strong>{b.clicksCount} cliques</strong> ({ctr}%)
                        </TableCell>
                        <TableCell>
                          <select
                            value={b.status}
                            onChange={(e) =>
                              runAdminAction({
                                action: "UPDATE_BANNER_STATUS",
                                bannerId: b.id,
                                status: e.target.value as BannerStatus,
                              })
                            }
                            className="h-8 rounded-md border border-slate-300 bg-white px-2 text-xs"
                          >
                            {Object.entries(BANNER_STATUS_CONFIG).map(([k, cfg]) => (
                              <option key={k} value={k}>
                                {cfg.label}
                              </option>
                            ))}
                          </select>
                        </TableCell>
                        <TableCell>
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() =>
                              runAdminAction({ action: "DELETE_BANNER", bannerId: b.id })
                            }
                            title="Excluir banner"
                          >
                            <Trash2 className="h-4 w-4 text-red-600" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ABA 3: PLANOS DE ASSINATURA & CATEGORIAS */}
        <TabsContent value="planos" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Planos de Assinatura & Prazo de Carência</CardTitle>
                <CardDescription>
                  Ajuste valores (padrão R$ 20/mês e R$ 200/ano) e dias de carência automática.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {plans.map((p) => {
                  const edit = planEdits[p.id];
                  return (
                    <div key={p.id} className="rounded-xl border border-slate-200 p-4 space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="sm:col-span-2 space-y-1">
                          <Label className="text-xs">Nome do Plano</Label>
                          <Input
                            value={edit?.name ?? p.name}
                            onChange={(e) =>
                              setPlanEdits((prev) => ({
                                ...prev,
                                [p.id]: { ...prev[p.id], name: e.target.value },
                              }))
                            }
                          />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Preço (R$)</Label>
                          <Input
                            type="number"
                            step="0.01"
                            value={edit?.priceReais ?? "20.00"}
                            onChange={(e) =>
                              setPlanEdits((prev) => ({
                                ...prev,
                                [p.id]: { ...prev[p.id], priceReais: e.target.value },
                              }))
                            }
                          />
                        </div>
                      </div>

                      <div className="flex items-end justify-between gap-3">
                        <div className="w-40 space-y-1">
                          <Label className="text-xs">Dias de Carência</Label>
                          <Input
                            type="number"
                            value={edit?.graceDays ?? "5"}
                            onChange={(e) =>
                              setPlanEdits((prev) => ({
                                ...prev,
                                [p.id]: { ...prev[p.id], graceDays: e.target.value },
                              }))
                            }
                          />
                        </div>
                        <Button
                          size="sm"
                          disabled={loading}
                          onClick={() =>
                            runAdminAction({
                              action: "UPDATE_PLAN",
                              id: p.id,
                              name: edit.name,
                              priceReais: Number(edit.priceReais),
                              graceDays: Number(edit.graceDays),
                              active: edit.active,
                            })
                          }
                        >
                          Salvar Plano
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>

            {/* CRUD de Categorias */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Categorias do Diretório ({categories.length})</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    placeholder="Nome da nova categoria..."
                    value={newCat.name}
                    onChange={(e) => setNewCat({ ...newCat, name: e.target.value })}
                  />
                  <Button
                    disabled={loading || !newCat.name.trim()}
                    onClick={async () => {
                      const ok = await runAdminAction({
                        action: "UPSERT_CATEGORY",
                        name: newCat.name,
                        icon: newCat.icon,
                        sortOrder: categories.length + 1,
                      });
                      if (ok) setNewCat({ ...newCat, name: "" });
                    }}
                  >
                    Adicionar
                  </Button>
                </div>

                <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                  {categories.map((cat) => (
                    <div
                      key={cat.id}
                      className="flex items-center justify-between px-4 py-2.5 text-sm"
                    >
                      <div>
                        <span className="font-medium text-[#0F2544]">{cat.name}</span>
                        <span className="ml-2 text-xs text-slate-400">
                          ({cat.businessesCount} empresas)
                        </span>
                      </div>
                      {cat.businessesCount === 0 && (
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() =>
                            runAdminAction({ action: "DELETE_CATEGORY", id: cat.id })
                          }
                        >
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* ABA 4: RELATÓRIO FINANCEIRO DE ASSINATURAS */}
        <TabsContent value="financeiro">
          <Card>
            <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <CardTitle>Relatório Financeiro de Assinaturas</CardTitle>
                <CardDescription>
                  Controle de adimplentes, pendentes e expirados com exportação CSV.
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="h-9 rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium"
                >
                  <option value="ALL">Todos os Status</option>
                  <option value="ACTIVE">Adimplentes (ACTIVE)</option>
                  <option value="PENDING">Pendentes (PENDING)</option>
                  <option value="PAST_DUE">Em Carência (PAST_DUE)</option>
                  <option value="EXPIRED">Expirados (EXPIRED)</option>
                </select>
                <Button asChild size="sm" variant="gold">
                  <a href="/api/admin/export-csv" download>
                    <Download className="h-3.5 w-3.5" />
                    Baixar CSV
                  </a>
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Empresa</TableHead>
                    <TableHead>Responsável</TableHead>
                    <TableHead>Plano</TableHead>
                    <TableHead>Valor</TableHead>
                    <TableHead>Status Assinatura</TableHead>
                    <TableHead>Vencimento</TableHead>
                    <TableHead>Fim da Carência</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredSubscriptions.map((sub) => (
                    <TableRow key={sub.id}>
                      <TableCell className="font-semibold text-[#0F2544]">
                        {sub.businessName}
                      </TableCell>
                      <TableCell>{sub.ownerName}</TableCell>
                      <TableCell>{sub.planName}</TableCell>
                      <TableCell className="font-semibold">
                        {formatCentsBRL(sub.priceCents)}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            sub.status === "ACTIVE"
                              ? "success"
                              : sub.status === "PENDING" || sub.status === "PAST_DUE"
                                ? "warning"
                                : "destructive"
                          }
                        >
                          {sub.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{formatDateBR(sub.currentPeriodEnd)}</TableCell>
                      <TableCell>{formatDateBR(sub.graceEndsAt)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ABA 5: GERADOR DE ARTES SOCIAIS NO ADMIN */}
        <TabsContent value="social">
          <SocialCardGenerator
            business={firstBusinessForCard}
            businessesList={businesses.map((b) => ({
              id: b.id,
              name: b.name,
              categoryName: b.categoryName,
              headline: b.headline,
              whatsapp: b.whatsapp,
              instagram: b.instagram,
              city: b.city,
              state: b.state,
              logoUrl: b.logoUrl,
            }))}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
