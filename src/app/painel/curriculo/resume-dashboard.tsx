"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import Link from "next/link";
import {
  Eye,
  EyeOff,
  FileText,
  Shield,
  Trash2,
  Upload,
  CheckCircle2,
  BriefcaseBusiness,
  AlertTriangle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  AFFILIATION_CONFIG,
  BRAZILIAN_STATES,
  CAREER_AREAS,
  WORK_MODEL_LABELS,
} from "@/lib/constants";
import { formatDateBR } from "@/lib/utils";
import type { ApplicationStatus, ResumeAffiliation, WorkModel } from "@prisma/client";

interface ResumeDashboardProps {
  user: {
    name: string;
    email: string;
    phone: string | null;
  };
  initialResume: {
    id: string;
    fullName: string;
    photoUrl: string | null;
    affiliation: ResumeAffiliation;
    headline: string;
    area: string;
    summary: string;
    experiences: string | null;
    education: string | null;
    city: string;
    state: string;
    whatsapp: string;
    linkedin: string | null;
    pdfUrl: string | null;
    skills: string[];
    isPublic: boolean;
    lgpdConsentAt: string;
    viewsCount: number;
  } | null;
  applications: {
    id: string;
    status: ApplicationStatus;
    createdAt: string;
    job: {
      id: string;
      title: string;
      city: string;
      state: string;
      workModel: WorkModel;
      businessName: string;
    };
  }[];
  restrictedNotice?: boolean;
}

export function ResumeDashboard({
  user,
  initialResume,
  applications,
  restrictedNotice,
}: ResumeDashboardProps) {
  const router = useRouter();
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(
    restrictedNotice
      ? {
          type: "err",
          text: "A busca completa no Banco de Currículos é restrita a Empresas anunciantes e Irmãos verificados.",
        }
      : null
  );
  const [saving, setSaving] = useState(false);
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const [form, setForm] = useState({
    fullName: initialResume?.fullName ?? user.name,
    photoUrl: initialResume?.photoUrl ?? "",
    affiliation: (initialResume?.affiliation ?? "COMUNIDADE") as ResumeAffiliation,
    headline: initialResume?.headline ?? "",
    area: initialResume?.area ?? CAREER_AREAS[0],
    summary: initialResume?.summary ?? "",
    experiences: initialResume?.experiences ?? "",
    education: initialResume?.education ?? "",
    city: initialResume?.city ?? "São Paulo",
    state: initialResume?.state ?? "SP",
    whatsapp: initialResume?.whatsapp ?? user.phone ?? "",
    linkedin: initialResume?.linkedin ?? "",
    pdfUrl: initialResume?.pdfUrl ?? "",
    skillsText: initialResume?.skills.join(", ") ?? "",
    isPublic: initialResume?.isPublic ?? true,
    lgpdConsent: Boolean(initialResume?.lgpdConsentAt),
  });

  async function handleFileUpload(file: File, kind: "image" | "pdf", folder: string) {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("kind", kind);
    fd.append("folder", folder);

    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (!res.ok) {
      setFeedback({ type: "err", text: data.error || "Erro ao enviar arquivo." });
      return null;
    }
    return data.url as string;
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!form.lgpdConsent) {
      setFeedback({
        type: "err",
        text: "Marque o aceite do termo de consentimento LGPD antes de salvar seu currículo.",
      });
      return;
    }

    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/painel/curriculo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "err", text: data.error || "Erro ao salvar currículo." });
        return;
      }
      setFeedback({ type: "ok", text: data.message });
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleVisibility() {
    const nextValue = !form.isPublic;
    const res = await fetch("/api/painel/curriculo", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPublic: nextValue }),
    });
    const data = await res.json();
    if (res.ok) {
      setForm((prev) => ({ ...prev, isPublic: nextValue }));
      setFeedback({ type: "ok", text: data.message });
      router.refresh();
    }
  }

  async function handlePermanentDelete() {
    setSaving(true);
    const res = await fetch("/api/painel/curriculo", { method: "DELETE" });
    if (res.ok) {
      await signOut({ callbackUrl: "/" });
    } else {
      setSaving(false);
      setFeedback({ type: "err", text: "Erro ao excluir conta. Tente novamente." });
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold text-[#0F2544]">
              Meu Currículo Gratuito
            </h1>
            <Badge variant={AFFILIATION_CONFIG[form.affiliation].badgeVariant}>
              {AFFILIATION_CONFIG[form.affiliation].label}
            </Badge>
          </div>
          <p className="text-sm text-slate-600 mt-1">
            Mantenha seu perfil profissional atualizado e candidate-se às vagas abertas sem nenhum custo.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {initialResume && (
            <Badge variant={form.isPublic ? "success" : "warning"}>
              {form.isPublic ? "Visível p/ Empresas" : "Currículo Oculto (LGPD)"}
            </Badge>
          )}
          <Button asChild variant="outline" size="sm">
            <Link href="/vagas">
              <BriefcaseBusiness className="h-4 w-4" />
              Explorar Vagas
            </Link>
          </Button>
        </div>
      </div>

      {feedback && (
        <div
          className={`rounded-[4px] border p-4 text-sm font-medium ${
            feedback.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {feedback.text}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* 1. Seleção Obrigatória de Vínculo */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">1. Vínculo / Origem *</CardTitle>
            <CardDescription>
              Selecione seu vínculo institucional para exibir o selo correspondente aos recrutadores.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {(Object.keys(AFFILIATION_CONFIG) as ResumeAffiliation[]).map((key) => {
              const cfg = AFFILIATION_CONFIG[key];
              const selected = form.affiliation === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setForm({ ...form, affiliation: key })}
                  className={`rounded-[4px] border p-3.5 text-left transition-all cursor-pointer ${
                    selected
                      ? "border-[#0F2544] bg-[#0F2544]/5 ring-2 ring-[#0F2544]/20"
                      : "border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <Badge variant={cfg.badgeVariant} className="mb-2">
                    {cfg.shortLabel}
                  </Badge>
                  <div className="text-sm font-bold text-[#0F2544]">{cfg.label}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{cfg.description}</div>
                </button>
              );
            })}
          </CardContent>
        </Card>

        {/* 2. Dados Profissionais e PDF */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">2. Dados Profissionais, Habilidades e PDF</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Nome Completo *</Label>
                <Input
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Cargo Pretendido / Título Profissional *</Label>
                <Input
                  required
                  value={form.headline}
                  onChange={(e) => setForm({ ...form, headline: e.target.value })}
                  placeholder="Ex.: Analista Financeiro Pleno | Desenvolvedor Web"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="sm:col-span-2 space-y-1.5">
                <Label>Área de Atuação *</Label>
                <select
                  value={form.area}
                  onChange={(e) => setForm({ ...form, area: e.target.value })}
                  className="flex h-10 w-full rounded-[4px] border border-slate-300 bg-white px-3 text-sm"
                >
                  {CAREER_AREAS.map((area) => (
                    <option key={area} value={area}>
                      {area}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <Label>Cidade *</Label>
                <Input
                  required
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                />
              </div>

              <div className="space-y-1.5">
                <Label>UF *</Label>
                <select
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  className="flex h-10 w-full rounded-[4px] border border-slate-300 bg-white px-2 text-sm"
                >
                  {BRAZILIAN_STATES.map((uf) => (
                    <option key={uf} value={uf}>
                      {uf}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Telefone / WhatsApp com DDD *</Label>
                <Input
                  required
                  value={form.whatsapp}
                  onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                  placeholder="11999999999"
                />
              </div>
              <div className="space-y-1.5">
                <Label>LinkedIn (Opcional)</Label>
                <Input
                  value={form.linkedin}
                  onChange={(e) => setForm({ ...form, linkedin: e.target.value })}
                  placeholder="https://linkedin.com/in/seuperfil"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Resumo Profissional *</Label>
              <Textarea
                required
                rows={3}
                value={form.summary}
                onChange={(e) => setForm({ ...form, summary: e.target.value })}
                placeholder="Apresente sua trajetória, principais competências e objetivos..."
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Experiências Profissionais</Label>
                <Textarea
                  rows={4}
                  value={form.experiences}
                  onChange={(e) => setForm({ ...form, experiences: e.target.value })}
                  placeholder="• Empresa X (2022 - Atual): Principais entregas..."
                />
              </div>
              <div className="space-y-1.5">
                <Label>Formação Acadêmica & Cursos</Label>
                <Textarea
                  rows={4}
                  value={form.education}
                  onChange={(e) => setForm({ ...form, education: e.target.value })}
                  placeholder="• Bacharelado em Administração — Universidade..."
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Habilidades / Tags (separadas por vírgula)</Label>
              <Input
                value={form.skillsText}
                onChange={(e) => setForm({ ...form, skillsText: e.target.value })}
                placeholder="Excel Avançado, Gestão de Projetos, Vendas B2B, Inglês"
              />
            </div>

            {/* Uploads: Foto + Currículo PDF */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div className="rounded-[4px] border border-slate-200 p-4 space-y-2">
                <Label>Currículo em PDF (Máx. 8 MB)</Label>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex items-center gap-2 rounded-[4px] border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium cursor-pointer hover:bg-slate-50">
                    <Upload className="h-4 w-4 text-[#0F2544]" />
                    <span>{uploadingPdf ? "Enviando PDF..." : "Enviar Arquivo PDF"}</span>
                    <input
                      type="file"
                      accept="application/pdf"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        setUploadingPdf(true);
                        const url = await handleFileUpload(f, "pdf", "resumes");
                        if (url) setForm((p) => ({ ...p, pdfUrl: url }));
                        setUploadingPdf(false);
                      }}
                    />
                  </label>
                  {form.pdfUrl && (
                    <a
                      href={form.pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:underline"
                    >
                      <FileText className="h-4 w-4" />
                      Visualizar PDF Enviado
                    </a>
                  )}
                </div>
              </div>

              <div className="rounded-[4px] border border-slate-200 p-4 space-y-2">
                <Label>Foto de Perfil (Opcional)</Label>
                <div className="flex items-center gap-3">
                  {form.photoUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={form.photoUrl}
                      alt="Foto"
                      className="h-12 w-12 rounded-full object-cover border border-slate-200"
                    />
                  )}
                  <label className="inline-flex items-center gap-2 rounded-[4px] border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium cursor-pointer hover:bg-slate-50">
                    <Upload className="h-4 w-4" />
                    <span>{uploadingPhoto ? "Enviando..." : "Enviar Foto"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        setUploadingPhoto(true);
                        const url = await handleFileUpload(f, "image", "avatars");
                        if (url) setForm((p) => ({ ...p, photoUrl: url }));
                        setUploadingPhoto(false);
                      }}
                    />
                  </label>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 3. Privacidade & Conformidade LGPD */}
        <Card className="border-slate-300">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Shield className="h-5 w-5 text-[#0F2544]" />
              <span>3. Privacidade e Controle de Dados (LGPD)</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={form.lgpdConsent}
                onChange={(e) => setForm({ ...form, lgpdConsent: e.target.checked })}
                className="mt-1 h-4 w-4 rounded border-slate-300 text-[#0F2544] focus:ring-[#0F2544]"
              />
              <span className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                <strong>Termo de Consentimento LGPD (Obrigatório):</strong> Autorizo a disponibilização dos dados deste currículo exclusivamente para fins de recrutamento e seleção por empresas e membros autenticados no Banco de Negócios, ciente de que posso ocultar meu perfil ou excluir definitivamente minha conta a qualquer momento.
              </span>
            </label>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
              <Button type="submit" variant="gold" size="lg" disabled={saving}>
                <CheckCircle2 className="h-4 w-4" />
                {saving ? "Salvando Currículo..." : "Salvar Currículo Gratuito"}
              </Button>

              <div className="flex flex-wrap items-center gap-2">
                {initialResume && (
                  <Button type="button" variant="outline" onClick={handleToggleVisibility}>
                    {form.isPublic ? (
                      <>
                        <EyeOff className="h-4 w-4" />
                        Ocultar Currículo Agora
                      </>
                    ) : (
                      <>
                        <Eye className="h-4 w-4" />
                        Tornar Currículo Visível
                      </>
                    )}
                  </Button>
                )}

                <Button
                  type="button"
                  variant="destructive"
                  onClick={() => setConfirmDeleteOpen((v) => !v)}
                >
                  <Trash2 className="h-4 w-4" />
                  Excluir Conta e Dados (LGPD)
                </Button>
              </div>
            </div>

            {confirmDeleteOpen && (
              <div className="rounded-[4px] border border-red-300 bg-red-50 p-4 space-y-3">
                <div className="flex items-start gap-2 text-sm text-red-800">
                  <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
                  <div>
                    <strong>Atenção — Exclusão Definitiva:</strong> Esta ação removerá permanentemente sua conta, seu currículo, seu arquivo PDF e todas as candidaturas associadas.
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    disabled={saving}
                    onClick={handlePermanentDelete}
                  >
                    Confirmar Exclusão Definitiva
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setConfirmDeleteOpen(false)}
                  >
                    Cancelar
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </form>

      {/* 4. Histórico de Candidaturas */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Minhas Candidaturas ({applications.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {applications.length === 0 ? (
            <p className="text-sm text-slate-500">
              Você ainda não enviou candidaturas pela plataforma.{" "}
              <Link href="/vagas" className="font-semibold text-[#0F2544] hover:underline">
                Ver vagas disponíveis →
              </Link>
            </p>
          ) : (
            <div className="space-y-3">
              {applications.map((app) => (
                <div
                  key={app.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-[4px] border border-slate-200 p-4"
                >
                  <div>
                    <Link
                      href={`/vagas/${app.job.id}`}
                      className="font-semibold text-[#0F2544] hover:underline"
                    >
                      {app.job.title}
                    </Link>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {app.job.businessName} • {app.job.city}/{app.job.state} (
                      {WORK_MODEL_LABELS[app.job.workModel]})
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-slate-400">
                      Enviada em {formatDateBR(app.createdAt)}
                    </span>
                    <Badge variant="secondary">{app.status}</Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
