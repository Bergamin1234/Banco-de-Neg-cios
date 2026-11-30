"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Building2,
  Check,
  Copy,
  CreditCard,
  ExternalLink,
  Eye,
  Megaphone,
  MessageCircle,
  QrCode,
  Sparkles,
  Trash2,
  Upload,
  BriefcaseBusiness,
  CheckCircle2,
} from "lucide-react";
import { InstagramIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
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
  BANNER_POSITION_LABELS,
  BANNER_STATUS_CONFIG,
  BRAZILIAN_STATES,
  BUSINESS_STATUS_CONFIG,
  CAREER_AREAS,
  CONTRACT_TYPE_LABELS,
  WORK_MODEL_LABELS,
} from "@/lib/constants";
import { formatCentsBRL, formatDateBR } from "@/lib/utils";
import { SocialCardGenerator } from "@/components/social-card-generator";
import type {
  BannerPosition,
  BannerStatus,
  BusinessStatus,
  ContractType,
  PaymentReferenceType,
  PaymentStatus,
  PlanInterval,
  WorkModel,
} from "@prisma/client";

interface AdvertiserDashboardProps {
  user: {
    id: string;
    name: string;
    email: string;
    loja: string | null;
    cim: string | null;
    isVerifiedBrother: boolean;
  };
  business: {
    id: string;
    categoryId: string;
    name: string;
    slug: string;
    headline: string | null;
    description: string;
    servicesText: string | null;
    openingHours: string | null;
    logoUrl: string | null;
    coverUrl: string | null;
    phone: string | null;
    whatsapp: string;
    instagram: string | null;
    website: string | null;
    city: string;
    state: string;
    address: string | null;
    status: BusinessStatus;
    viewsCount: number;
    whatsappClicks: number;
    instagramClicks: number;
    images: { id: string; url: string; caption: string | null }[];
  } | null;
  categories: { id: string; name: string }[];
  plans: {
    id: string;
    name: string;
    code: string;
    description: string | null;
    priceCents: number;
    interval: PlanInterval;
    graceDays: number;
    features: string[];
  }[];
  activeSubscription: {
    id: string;
    status: string;
    currentPeriodEnd: string | null;
    graceEndsAt: string | null;
    planName: string;
  } | null;
  payments: {
    id: string;
    referenceType: PaymentReferenceType;
    amountCents: number;
    status: PaymentStatus;
    provider: string;
    pixQrCode: string | null;
    pixCopyPaste: string | null;
    paidAt: string | null;
    createdAt: string;
  }[];
  bannerFormats: {
    id: string;
    position: BannerPosition;
    name: string;
    dimensionsLabel: string;
    priceCents: number;
  }[];
  banners: {
    id: string;
    title: string;
    position: BannerPosition;
    priceCents: number;
    startDate: string;
    endDate: string;
    status: BannerStatus;
    viewsCount: number;
    clicksCount: number;
  }[];
  jobs: {
    id: string;
    title: string;
    area: string;
    city: string;
    state: string;
    workModel: WorkModel;
    contractType: ContractType;
    active: boolean;
    viewsCount: number;
    applicationsCount: number;
    createdAt: string;
  }[];
  isMockPaymentMode: boolean;
}

export function AdvertiserDashboard({
  user,
  business,
  categories,
  plans,
  activeSubscription,
  payments,
  bannerFormats,
  banners,
  jobs,
  isMockPaymentMode,
}: AdvertiserDashboardProps) {
  const router = useRouter();
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingField, setUploadingField] = useState<string | null>(null);

  // Estado do Perfil da Empresa
  const [profile, setProfile] = useState({
    id: business?.id ?? "",
    categoryId: business?.categoryId ?? categories[0]?.id ?? "",
    name: business?.name ?? "",
    headline: business?.headline ?? "",
    description: business?.description ?? "",
    servicesText: business?.servicesText ?? "",
    openingHours: business?.openingHours ?? "Segunda a Sexta, das 08h às 18h",
    logoUrl: business?.logoUrl ?? "",
    coverUrl: business?.coverUrl ?? "",
    phone: business?.phone ?? "",
    whatsapp: business?.whatsapp ?? "",
    instagram: business?.instagram ?? "",
    website: business?.website ?? "",
    city: business?.city ?? "",
    state: business?.state ?? "SP",
    address: business?.address ?? "",
    loja: user.loja ?? "",
    cim: user.cim ?? "",
    galleryUrls: business?.images.map((i) => i.url) ?? [],
  });

  // Estado do Checkout PIX em exibição
  const [activePixPayment, setActivePixPayment] = useState<{
    id: string;
    amountCents: number;
    pixQrCode: string | null;
    pixCopyPaste: string | null;
  } | null>(() => {
    const pending = payments.find((p) => p.status === "PENDING" && p.pixCopyPaste);
    return pending
      ? {
          id: pending.id,
          amountCents: pending.amountCents,
          pixQrCode: pending.pixQrCode,
          pixCopyPaste: pending.pixCopyPaste,
        }
      : null;
  });

  const [billingLoading, setBillingLoading] = useState(false);
  const [copiedPix, setCopiedPix] = useState(false);

  // Estado de Novo Banner
  const [bannerForm, setBannerForm] = useState({
    position: (bannerFormats[0]?.position ?? "HERO_CAROUSEL") as BannerPosition,
    categoryId: business?.categoryId ?? categories[0]?.id ?? "",
    title: "",
    subtitle: "",
    imageUrl: "",
    whatsappNumber: business?.whatsapp ?? "",
    whatsappMessage: "",
    instagramHandle: business?.instagram ?? "",
    targetUrl: business?.website ?? "",
  });

  // Estado de Nova Vaga
  const [jobForm, setJobForm] = useState({
    title: "",
    area: CAREER_AREAS[0] as string,
    workModel: "PRESENCIAL" as WorkModel,
    contractType: "CLT" as ContractType,
    salaryRange: "",
    city: business?.city ?? "São Paulo",
    state: business?.state ?? "SP",
    description: "",
    requirements: "",
    contactWhatsapp: business?.whatsapp ?? "",
    contactEmail: user.email,
  });

  async function uploadImageFile(file: File, folder: string): Promise<string | null> {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("kind", "image");
    fd.append("folder", folder);

    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (!res.ok) {
      setFeedback({ type: "err", text: data.error || "Falha no upload da imagem." });
      return null;
    }
    return data.url as string;
  }

  async function handleSaveBusiness(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    setSavingProfile(true);
    try {
      const res = await fetch("/api/painel/empresa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "err", text: data.error || "Erro ao salvar empresa." });
      } else {
        setFeedback({ type: "ok", text: data.message || "Dados salvos com sucesso!" });
        if (data.business?.id) {
          setProfile((prev) => ({ ...prev, id: data.business.id }));
        }
        router.refresh();
      }
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleSubscribePlan(planId: string) {
    if (!business?.id && !profile.id) {
      setFeedback({
        type: "err",
        text: "Salve os dados básicos da sua empresa na aba 'Perfil & Fotos' antes de assinar.",
      });
      return;
    }
    setFeedback(null);
    setBillingLoading(true);
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "SUBSCRIPTION",
          planId,
          businessId: business?.id || profile.id,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "err", text: data.error || "Erro ao gerar cobrança PIX." });
        return;
      }
      setActivePixPayment(data.payment);
      setFeedback({
        type: "ok",
        text: "QR Code PIX gerado! Realize o pagamento para ativar imediatamente seu anúncio.",
      });
      router.refresh();
    } finally {
      setBillingLoading(false);
    }
  }

  async function handleSimulatePixConfirm(paymentId: string) {
    setBillingLoading(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/billing/mock-confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "err", text: data.error || "Falha ao confirmar PIX." });
        return;
      }
      setActivePixPayment(null);
      setFeedback({ type: "ok", text: data.message });
      router.refresh();
    } finally {
      setBillingLoading(false);
    }
  }

  async function handleContractBanner(e: React.FormEvent) {
    e.preventDefault();
    if (!business?.id) {
      setFeedback({ type: "err", text: "Cadastre sua empresa antes de contratar um banner." });
      return;
    }
    setBillingLoading(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/painel/banners", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...bannerForm, businessId: business.id }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "err", text: data.error || "Erro ao contratar banner." });
        return;
      }
      setActivePixPayment(data.payment);
      setBannerForm((prev) => ({ ...prev, title: "", subtitle: "" }));
      setFeedback({
        type: "ok",
        text: "Solicitação de banner criada! Efetue o pagamento PIX abaixo para publicação imediata.",
      });
      router.refresh();
    } finally {
      setBillingLoading(false);
    }
  }

  async function handleCreateJob(e: React.FormEvent) {
    e.preventDefault();
    if (!business?.id) return;
    setBillingLoading(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/painel/vagas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...jobForm, businessId: business.id }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "err", text: data.error || "Erro ao publicar vaga." });
        return;
      }
      setJobForm((prev) => ({ ...prev, title: "", description: "", requirements: "" }));
      setFeedback({ type: "ok", text: data.message });
      router.refresh();
    } finally {
      setBillingLoading(false);
    }
  }

  async function toggleJobStatus(jobId: string, active: boolean) {
    await fetch("/api/painel/vagas", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jobId, active }),
    });
    router.refresh();
  }

  const statusInfo = business ? BUSINESS_STATUS_CONFIG[business.status] : null;
  const currentCategoryName =
    categories.find((c) => c.id === profile.categoryId)?.name || "Empresa";

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Cabeçalho do Painel */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F2544]">
              Painel do Anunciante
            </h1>
            {statusInfo && <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>}
          </div>
          <p className="text-sm text-slate-600 mt-1">
            Olá, <strong>{user.name}</strong>. Gerencie sua vitrine, assinatura, banners e divulgações.
          </p>
        </div>

        {business && (
          <div className="flex flex-wrap items-center gap-2">
            <Button asChild variant="outline" size="sm">
              <Link href={`/empresas/${business.slug}`} target="_blank">
                <ExternalLink className="h-4 w-4" />
                Ver Página Pública
              </Link>
            </Button>
            <Button asChild variant="secondary" size="sm">
              <Link href="/curriculos">Buscar Currículos Gratuitos</Link>
            </Button>
          </div>
        )}
      </div>

      {/* Feedback Global */}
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

      {/* Modal/Card de PIX Pendente Ativo */}
      {activePixPayment && (
        <Card className="border-2 border-[#C9A227] bg-[#C9A227]/5">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <QrCode className="h-5 w-5 text-[#0F2544]" />
              <span>Pagamento PIX Aguardando Confirmação — {formatCentsBRL(activePixPayment.amountCents)}</span>
            </CardTitle>
            <CardDescription>
              Escaneie o QR Code no aplicativo do seu banco ou utilize o código PIX Copia e Cola abaixo.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            {activePixPayment.pixQrCode && (
              <div className="md:col-span-4 flex justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activePixPayment.pixQrCode}
                  alt="QR Code PIX"
                  className="h-52 w-auto rounded-xl border border-slate-200 bg-white p-2 shadow-xs"
                />
              </div>
            )}
            <div className="md:col-span-8 space-y-4">
              {activePixPayment.pixCopyPaste && (
                <div className="space-y-1.5">
                  <Label>Código PIX Copia e Cola</Label>
                  <div className="flex gap-2">
                    <Input readOnly value={activePixPayment.pixCopyPaste} className="font-mono text-xs" />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        navigator.clipboard.writeText(activePixPayment.pixCopyPaste || "");
                        setCopiedPix(true);
                        setTimeout(() => setCopiedPix(false), 2500);
                      }}
                    >
                      {copiedPix ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                      {copiedPix ? "Copiado" : "Copiar"}
                    </Button>
                  </div>
                </div>
              )}

              {isMockPaymentMode && (
                <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="text-xs text-emerald-900">
                    <strong>Ambiente de Homologação / Testes (Mock PIX):</strong> aprove este pagamento com 1 clique para testar a ativação automática imediata.
                  </div>
                  <Button
                    type="button"
                    variant="whatsapp"
                    disabled={billingLoading}
                    onClick={() => handleSimulatePixConfirm(activePixPayment.id)}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Simular PIX Pago (1 Clique)
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Métricas Rápidas da Empresa */}
      {business && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500">Visitas ao Perfil</p>
                <p className="text-2xl font-extrabold text-[#0F2544] mt-1">{business.viewsCount}</p>
              </div>
              <Eye className="h-8 w-8 text-slate-300" />
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500">Cliques no WhatsApp</p>
                <p className="text-2xl font-extrabold text-emerald-600 mt-1">
                  {business.whatsappClicks}
                </p>
              </div>
              <MessageCircle className="h-8 w-8 text-emerald-200" />
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500">Cliques no Instagram</p>
                <p className="text-2xl font-extrabold text-pink-600 mt-1">
                  {business.instagramClicks}
                </p>
              </div>
              <InstagramIcon className="h-8 w-8 text-pink-200" />
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500">Vencimento Assinatura</p>
                <p className="text-lg font-bold text-[#0F2544] mt-1">
                  {activeSubscription?.currentPeriodEnd
                    ? formatDateBR(activeSubscription.currentPeriodEnd)
                    : "Sem plano ativo"}
                </p>
              </div>
              <CreditCard className="h-8 w-8 text-[#C9A227]/60" />
            </CardContent>
          </Card>
        </div>
      )}

      {/* Abas Principais */}
      <Tabs defaultValue={business ? "perfil" : "perfil"} className="space-y-6">
        <TabsList className="flex flex-wrap h-auto gap-1 w-full justify-start p-1.5">
          <TabsTrigger value="perfil">
            <Building2 className="h-4 w-4 mr-1.5" />
            Perfil & Fotos
          </TabsTrigger>
          <TabsTrigger value="assinatura">
            <CreditCard className="h-4 w-4 mr-1.5" />
            Assinatura (R$ 20/mês | R$ 200/ano)
          </TabsTrigger>
          <TabsTrigger value="banners">
            <Megaphone className="h-4 w-4 mr-1.5" />
            Banners Promocionais
          </TabsTrigger>
          <TabsTrigger value="vagas">
            <BriefcaseBusiness className="h-4 w-4 mr-1.5" />
            Vagas Gratuitas ({jobs.length})
          </TabsTrigger>
          <TabsTrigger value="social">
            <Sparkles className="h-4 w-4 mr-1.5" />
            Gerar Arte Instagram / WhatsApp
          </TabsTrigger>
        </TabsList>

        {/* ABA 1: PERFIL DA EMPRESA */}
        <TabsContent value="perfil">
          <Card>
            <CardHeader>
              <CardTitle>Dados da Empresa, Produtos e Galeria</CardTitle>
              <CardDescription>
                Mantenha suas informações completas para maximizar contatos pelo WhatsApp e Instagram.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveBusiness} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2 space-y-1.5">
                    <Label>Nome da Empresa / Profissional *</Label>
                    <Input
                      required
                      value={profile.name}
                      onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                      placeholder="Ex.: Monteiro & Associados Advocacia"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Categoria *</Label>
                    <select
                      value={profile.categoryId}
                      onChange={(e) => setProfile({ ...profile, categoryId: e.target.value })}
                      className="flex h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                    >
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label>Frase de Destaque (aparece nos Cards e nas Redes Sociais)</Label>
                  <Input
                    value={profile.headline}
                    onChange={(e) => setProfile({ ...profile, headline: e.target.value })}
                    placeholder="Ex.: Especialistas em contabilidade consultiva com condições exclusivas para Irmãos."
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>Descrição Institucional *</Label>
                    <Textarea
                      required
                      rows={4}
                      value={profile.description}
                      onChange={(e) => setProfile({ ...profile, description: e.target.value })}
                      placeholder="Apresente sua história, diferenciais e atuação..."
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Lista de Produtos / Serviços</Label>
                    <Textarea
                      rows={4}
                      value={profile.servicesText}
                      onChange={(e) => setProfile({ ...profile, servicesText: e.target.value })}
                      placeholder={"• Consultoria Tributária\n• Planejamento Patrimonial\n• Contratos Societários"}
                    />
                  </div>
                </div>

                {/* Contatos e Redes */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="space-y-1.5">
                    <Label>WhatsApp com DDD *</Label>
                    <Input
                      required
                      value={profile.whatsapp}
                      onChange={(e) => setProfile({ ...profile, whatsapp: e.target.value })}
                      placeholder="11999999999"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Instagram (@usuario)</Label>
                    <Input
                      value={profile.instagram}
                      onChange={(e) => setProfile({ ...profile, instagram: e.target.value })}
                      placeholder="@suaempresa"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Site Oficial</Label>
                    <Input
                      value={profile.website}
                      onChange={(e) => setProfile({ ...profile, website: e.target.value })}
                      placeholder="https://suaempresa.com.br"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Horário de Atendimento</Label>
                    <Input
                      value={profile.openingHours}
                      onChange={(e) => setProfile({ ...profile, openingHours: e.target.value })}
                      placeholder="Seg a Sex, 08h às 18h"
                    />
                  </div>
                </div>

                {/* Endereço */}
                <div className="grid grid-cols-1 sm:grid-cols-6 gap-4">
                  <div className="sm:col-span-3 space-y-1.5">
                    <Label>Endereço Comercial</Label>
                    <Input
                      value={profile.address}
                      onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                      placeholder="Av. Paulista, 1000, Sala 42"
                    />
                  </div>
                  <div className="sm:col-span-2 space-y-1.5">
                    <Label>Cidade *</Label>
                    <Input
                      required
                      value={profile.city}
                      onChange={(e) => setProfile({ ...profile, city: e.target.value })}
                    />
                  </div>
                  <div className="sm:col-span-1 space-y-1.5">
                    <Label>UF *</Label>
                    <select
                      value={profile.state}
                      onChange={(e) => setProfile({ ...profile, state: e.target.value })}
                      className="flex h-10 w-full rounded-lg border border-slate-300 bg-white px-2 text-sm"
                    >
                      {BRAZILIAN_STATES.map((uf) => (
                        <option key={uf} value={uf}>
                          {uf}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Upload de Logo, Capa e Galeria */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  <div className="rounded-xl border border-slate-200 p-4 space-y-3">
                    <Label>Logo da Empresa (JPG, PNG, WEBP)</Label>
                    <div className="flex items-center gap-3">
                      {profile.logoUrl && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={profile.logoUrl}
                          alt="Logo"
                          className="h-14 w-14 rounded-xl object-cover border border-slate-200 bg-[#0F2544]"
                        />
                      )}
                      <label className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium cursor-pointer hover:bg-slate-50">
                        <Upload className="h-4 w-4" />
                        <span>{uploadingField === "logo" ? "Enviando..." : "Enviar Logo"}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={async (e) => {
                            const f = e.target.files?.[0];
                            if (!f) return;
                            setUploadingField("logo");
                            const url = await uploadImageFile(f, "logos");
                            if (url) setProfile((p) => ({ ...p, logoUrl: url }));
                            setUploadingField(null);
                          }}
                        />
                      </label>
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 p-4 space-y-3">
                    <Label>Galeria de Produtos / Serviços ({profile.galleryUrls.length} fotos)</Label>
                    <div className="flex flex-wrap items-center gap-2">
                      {profile.galleryUrls.map((url, idx) => (
                        <div key={idx} className="relative group">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={url}
                            alt="Galeria"
                            className="h-14 w-14 rounded-lg object-cover border border-slate-200"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setProfile((p) => ({
                                ...p,
                                galleryUrls: p.galleryUrls.filter((_, i) => i !== idx),
                              }))
                            }
                            className="absolute -top-1.5 -right-1.5 rounded-full bg-red-600 text-white p-0.5 cursor-pointer"
                            title="Remover imagem"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      ))}

                      <label className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-slate-300 px-3 py-2 text-xs font-medium cursor-pointer hover:bg-slate-50">
                        <Upload className="h-4 w-4" />
                        <span>{uploadingField === "gallery" ? "Enviando..." : "+ Foto"}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={async (e) => {
                            const f = e.target.files?.[0];
                            if (!f) return;
                            setUploadingField("gallery");
                            const url = await uploadImageFile(f, "gallery");
                            if (url) {
                              setProfile((p) => ({ ...p, galleryUrls: [...p.galleryUrls, url] }));
                            }
                            setUploadingField(null);
                          }}
                        />
                      </label>
                    </div>
                  </div>
                </div>

                {/* Dados Fraternos */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl bg-slate-50 p-4 border border-slate-200">
                  <div className="space-y-1.5">
                    <Label>Loja Maçônica (Opcional / Validação)</Label>
                    <Input
                      value={profile.loja}
                      onChange={(e) => setProfile({ ...profile, loja: e.target.value })}
                      placeholder="ARLS ..."
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>CIM (Opcional / Validação Administrativa)</Label>
                    <Input
                      value={profile.cim}
                      onChange={(e) => setProfile({ ...profile, cim: e.target.value })}
                      placeholder="Número do CIM"
                    />
                  </div>
                </div>

                <Button type="submit" variant="gold" size="lg" disabled={savingProfile}>
                  {savingProfile ? "Salvando alterações..." : "Salvar Perfil da Empresa"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ABA 2: ASSINATURA E HISTÓRICO DE FATURAS */}
        <TabsContent value="assinatura" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {plans.map((plan) => {
              const isYearly = plan.interval === "YEARLY";
              return (
                <Card
                  key={plan.id}
                  className={isYearly ? "border-2 border-[#C9A227]" : "border-slate-200"}
                >
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-xl">{plan.name}</CardTitle>
                      {isYearly && <Badge variant="gold">Economize R$ 40,00</Badge>}
                    </div>
                    <CardDescription>{plan.description}</CardDescription>
                    <div className="pt-2">
                      <span className="text-3xl font-extrabold text-[#0F2544]">
                        {formatCentsBRL(plan.priceCents)}
                      </span>
                      <span className="text-sm text-slate-500">
                        /{isYearly ? "ano" : "mês"}
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {plan.features.map((f) => (
                      <div key={f} className="flex items-center gap-2 text-sm text-slate-700">
                        <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                        <span>{f}</span>
                      </div>
                    ))}
                    <p className="text-xs text-slate-500 pt-2">
                      Prazo de carência automática antes de bloqueio público: {plan.graceDays} dias.
                    </p>
                  </CardContent>
                  <CardFooter>
                    <Button
                      type="button"
                      variant={isYearly ? "gold" : "default"}
                      className="w-full"
                      disabled={billingLoading}
                      onClick={() => handleSubscribePlan(plan.id)}
                    >
                      <QrCode className="h-4 w-4" />
                      Gerar PIX — {plan.name}
                    </Button>
                  </CardFooter>
                </Card>
              );
            })}
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Histórico de Faturas e Pagamentos</CardTitle>
            </CardHeader>
            <CardContent>
              {payments.length === 0 ? (
                <p className="text-sm text-slate-500">Nenhuma fatura gerada até o momento.</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Data</TableHead>
                      <TableHead>Referência</TableHead>
                      <TableHead>Valor</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Pago em</TableHead>
                      <TableHead>Ação</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {payments.map((pay) => (
                      <TableRow key={pay.id}>
                        <TableCell>{formatDateBR(pay.createdAt)}</TableCell>
                        <TableCell>
                          {pay.referenceType === "SUBSCRIPTION" ? "Assinatura Empresa" : "Banner Promocional"}
                        </TableCell>
                        <TableCell className="font-semibold">
                          {formatCentsBRL(pay.amountCents)}
                        </TableCell>
                        <TableCell>
                          <Badge variant={pay.status === "PAID" ? "success" : "warning"}>
                            {pay.status === "PAID" ? "Pago" : "Pendente PIX"}
                          </Badge>
                        </TableCell>
                        <TableCell>{formatDateBR(pay.paidAt)}</TableCell>
                        <TableCell>
                          {pay.status === "PENDING" && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                setActivePixPayment({
                                  id: pay.id,
                                  amountCents: pay.amountCents,
                                  pixQrCode: pay.pixQrCode,
                                  pixCopyPaste: pay.pixCopyPaste,
                                })
                              }
                            >
                              Ver PIX
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ABA 3: BANNERS PROMOCIONAIS */}
        <TabsContent value="banners" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Contratar Novo Banner Promocional (Vigência Mensal — 30 dias)</CardTitle>
              <CardDescription>
                Destaque promoções especiais no topo da Home, no meio da página ou em categorias específicas.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleContractBanner} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>Posição / Formato do Banner *</Label>
                    <select
                      value={bannerForm.position}
                      onChange={(e) =>
                        setBannerForm({
                          ...bannerForm,
                          position: e.target.value as BannerPosition,
                        })
                      }
                      className="flex h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                    >
                      {bannerFormats.map((fmt) => (
                        <option key={fmt.position} value={fmt.position}>
                          {fmt.name} — {formatCentsBRL(fmt.priceCents)}/mês ({fmt.dimensionsLabel})
                        </option>
                      ))}
                    </select>
                  </div>

                  {bannerForm.position === "DESTAQUE_CATEGORIA" && (
                    <div className="space-y-1.5">
                      <Label>Categoria Alvo *</Label>
                      <select
                        value={bannerForm.categoryId}
                        onChange={(e) =>
                          setBannerForm({ ...bannerForm, categoryId: e.target.value })
                        }
                        className="flex h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                      >
                        {categories.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>Título da Promoção *</Label>
                    <Input
                      required
                      value={bannerForm.title}
                      onChange={(e) => setBannerForm({ ...bannerForm, title: e.target.value })}
                      placeholder="Ex.: 25% OFF em Consultoria Tributária para Irmãos"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Subtítulo Complementar</Label>
                    <Input
                      value={bannerForm.subtitle}
                      onChange={(e) => setBannerForm({ ...bannerForm, subtitle: e.target.value })}
                      placeholder="Atendimento imediato em todo o Brasil"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <Label>WhatsApp de Destino</Label>
                    <Input
                      value={bannerForm.whatsappNumber}
                      onChange={(e) =>
                        setBannerForm({ ...bannerForm, whatsappNumber: e.target.value })
                      }
                      placeholder="11999999999"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Mensagem Personalizada no WhatsApp</Label>
                    <Input
                      value={bannerForm.whatsappMessage}
                      onChange={(e) =>
                        setBannerForm({ ...bannerForm, whatsappMessage: e.target.value })
                      }
                      placeholder="Olá! Vi a promoção no banner do Banco de Negócios..."
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Instagram (@usuario)</Label>
                    <Input
                      value={bannerForm.instagramHandle}
                      onChange={(e) =>
                        setBannerForm({ ...bannerForm, instagramHandle: e.target.value })
                      }
                      placeholder="@suaempresa"
                    />
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 p-4 space-y-2">
                  <Label>Arte do Banner *</Label>
                  <div className="flex flex-wrap items-center gap-3">
                    {bannerForm.imageUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={bannerForm.imageUrl}
                        alt="Preview Banner"
                        className="h-16 w-40 rounded-lg object-cover border border-slate-200"
                      />
                    )}
                    <label className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium cursor-pointer hover:bg-slate-50">
                      <Upload className="h-4 w-4" />
                      <span>
                        {uploadingField === "banner" ? "Enviando..." : "Fazer Upload da Arte"}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          setUploadingField("banner");
                          const url = await uploadImageFile(f, "banners");
                          if (url) setBannerForm((b) => ({ ...b, imageUrl: url }));
                          setUploadingField(null);
                        }}
                      />
                    </label>
                    {!bannerForm.imageUrl && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          setBannerForm((b) => ({ ...b, imageUrl: "/seed/banner-hero-1.svg" }))
                        }
                      >
                        Usar Modelo Institucional Padrão
                      </Button>
                    )}
                  </div>
                </div>

                <Button type="submit" variant="gold" disabled={billingLoading || !bannerForm.imageUrl}>
                  Contratar Banner e Gerar PIX
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Métricas de Banners Contratados */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Meus Banners & Métricas de CTR</CardTitle>
            </CardHeader>
            <CardContent>
              {banners.length === 0 ? (
                <p className="text-sm text-slate-500">Você ainda não possui banners contratados.</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Promoção</TableHead>
                      <TableHead>Posição</TableHead>
                      <TableHead>Vigência</TableHead>
                      <TableHead>Impressões</TableHead>
                      <TableHead>Cliques</TableHead>
                      <TableHead>CTR</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {banners.map((b) => {
                      const ctr =
                        b.viewsCount > 0 ? ((b.clicksCount / b.viewsCount) * 100).toFixed(1) : "0.0";
                      const st = BANNER_STATUS_CONFIG[b.status];
                      return (
                        <TableRow key={b.id}>
                          <TableCell className="font-medium">{b.title}</TableCell>
                          <TableCell className="text-xs">
                            {BANNER_POSITION_LABELS[b.position]}
                          </TableCell>
                          <TableCell className="text-xs">
                            {formatDateBR(b.startDate)} até {formatDateBR(b.endDate)}
                          </TableCell>
                          <TableCell>{b.viewsCount}</TableCell>
                          <TableCell className="font-semibold text-emerald-700">
                            {b.clicksCount}
                          </TableCell>
                          <TableCell className="font-semibold">{ctr}%</TableCell>
                          <TableCell>
                            <Badge variant={st.variant}>{st.label}</Badge>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ABA 4: VAGAS DE EMPREGO GRATUITAS */}
        <TabsContent value="vagas" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Publicar Nova Vaga de Emprego (100% Gratuito)</CardTitle>
              <CardDescription>
                Divulgue oportunidades para Maçons, DeMolays, Filhas de Jó e Comunidade.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateJob} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-2 space-y-1.5">
                    <Label>Título do Cargo *</Label>
                    <Input
                      required
                      value={jobForm.title}
                      onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })}
                      placeholder="Ex.: Analista Administrativo Pleno"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Área de Atuação *</Label>
                    <select
                      value={jobForm.area}
                      onChange={(e) => setJobForm({ ...jobForm, area: e.target.value })}
                      className="flex h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                    >
                      {CAREER_AREAS.map((area) => (
                        <option key={area} value={area}>
                          {area}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  <div className="space-y-1.5">
                    <Label>Modalidade</Label>
                    <select
                      value={jobForm.workModel}
                      onChange={(e) =>
                        setJobForm({ ...jobForm, workModel: e.target.value as WorkModel })
                      }
                      className="flex h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                    >
                      {Object.entries(WORK_MODEL_LABELS).map(([k, v]) => (
                        <option key={k} value={k}>
                          {v}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <Label>Contrato</Label>
                    <select
                      value={jobForm.contractType}
                      onChange={(e) =>
                        setJobForm({ ...jobForm, contractType: e.target.value as ContractType })
                      }
                      className="flex h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                    >
                      {Object.entries(CONTRACT_TYPE_LABELS).map(([k, v]) => (
                        <option key={k} value={k}>
                          {v}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <Label>Faixa Salarial</Label>
                    <Input
                      value={jobForm.salaryRange}
                      onChange={(e) => setJobForm({ ...jobForm, salaryRange: e.target.value })}
                      placeholder="Ex.: R$ 3.500,00"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label>Cidade *</Label>
                    <Input
                      required
                      value={jobForm.city}
                      onChange={(e) => setJobForm({ ...jobForm, city: e.target.value })}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label>UF *</Label>
                    <select
                      value={jobForm.state}
                      onChange={(e) => setJobForm({ ...jobForm, state: e.target.value })}
                      className="flex h-10 w-full rounded-lg border border-slate-300 bg-white px-2 text-sm"
                    >
                      {BRAZILIAN_STATES.map((uf) => (
                        <option key={uf} value={uf}>
                          {uf}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>Descrição da Vaga *</Label>
                    <Textarea
                      required
                      value={jobForm.description}
                      onChange={(e) => setJobForm({ ...jobForm, description: e.target.value })}
                      placeholder="Responsabilidades, rotina e benefícios..."
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Requisitos</Label>
                    <Textarea
                      value={jobForm.requirements}
                      onChange={(e) => setJobForm({ ...jobForm, requirements: e.target.value })}
                      placeholder="Formação, conhecimentos técnicos..."
                    />
                  </div>
                </div>

                <Button type="submit" disabled={billingLoading || !business}>
                  Publicar Vaga Gratuitamente
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Vagas Publicadas pela Empresa</CardTitle>
            </CardHeader>
            <CardContent>
              {jobs.length === 0 ? (
                <p className="text-sm text-slate-500">Nenhuma vaga cadastrada.</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Cargo</TableHead>
                      <TableHead>Local / Modalidade</TableHead>
                      <TableHead>Visualizações</TableHead>
                      <TableHead>Candidaturas</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Ação</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {jobs.map((j) => (
                      <TableRow key={j.id}>
                        <TableCell className="font-semibold">
                          <Link href={`/vagas/${j.id}`} className="hover:underline text-[#0F2544]">
                            {j.title}
                          </Link>
                        </TableCell>
                        <TableCell className="text-xs">
                          {j.city}/{j.state} • {WORK_MODEL_LABELS[j.workModel]}
                        </TableCell>
                        <TableCell>{j.viewsCount}</TableCell>
                        <TableCell className="font-semibold">{j.applicationsCount}</TableCell>
                        <TableCell>
                          <Badge variant={j.active ? "success" : "secondary"}>
                            {j.active ? "Aberta" : "Encerrada"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => toggleJobStatus(j.id, !j.active)}
                          >
                            {j.active ? "Encerrar" : "Reabrir"}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ABA 5: GERADOR DE ARTES SOCIAIS */}
        <TabsContent value="social">
          <SocialCardGenerator
            business={{
              name: profile.name || "Sua Empresa",
              categoryName: currentCategoryName,
              headline: profile.headline || profile.description,
              whatsapp: profile.whatsapp || "11999999999",
              instagram: profile.instagram,
              city: profile.city || "São Paulo",
              state: profile.state || "SP",
              logoUrl: profile.logoUrl,
            }}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
