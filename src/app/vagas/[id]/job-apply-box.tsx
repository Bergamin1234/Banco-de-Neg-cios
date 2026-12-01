"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Mail, MessageCircle, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { buildWhatsAppLink } from "@/lib/utils";

export function JobApplyBox({
  jobId,
  jobTitle,
  businessName,
  contactWhatsapp,
  contactEmail,
  isAuthenticated,
  hasResume,
  alreadyApplied,
}: {
  jobId: string;
  jobTitle: string;
  businessName: string;
  contactWhatsapp?: string | null;
  contactEmail?: string | null;
  isAuthenticated: boolean;
  hasResume: boolean;
  alreadyApplied: boolean;
}) {
  const [message, setMessage] = useState("");
  const [applied, setApplied] = useState(alreadyApplied);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  async function handleApply(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/vagas/${jobId}/candidatar`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "err", text: data.error || "Falha ao enviar candidatura." });
        return;
      }
      setApplied(true);
      setFeedback({ type: "ok", text: data.message });
    } finally {
      setLoading(false);
    }
  }

  const waHref = contactWhatsapp
    ? buildWhatsAppLink(
        contactWhatsapp,
        `Olá! Vi a vaga "${jobTitle}" da empresa ${businessName} no Banco de Negócios e gostaria de me candidatar.`
      )
    : null;

  return (
    <div className="space-y-4">
      {feedback && (
        <div
          className={`rounded-[4px] border p-3 text-xs font-medium ${
            feedback.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {applied ? (
        <div className="rounded-[4px] border border-emerald-200 bg-emerald-50 p-4 flex items-center gap-2.5 text-sm font-semibold text-emerald-800">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <span>Candidatura já enviada com seu currículo pela plataforma!</span>
        </div>
      ) : !isAuthenticated ? (
        <div className="rounded-[4px] border border-slate-200 bg-slate-50 p-4 space-y-3">
          <p className="text-xs text-slate-600">
            Crie sua conta gratuita ou entre para enviar seu currículo diretamente pela plataforma:
          </p>
          <div className="flex flex-col gap-2">
            <Button asChild variant="gold" className="w-full">
              <Link href="/cadastro?tipo=CANDIDATO">Cadastrar Currículo Grátis</Link>
            </Button>
            <Button asChild variant="outline" className="w-full">
              <Link href={`/entrar?callbackUrl=/vagas/${jobId}`}>Já tenho conta — Entrar</Link>
            </Button>
          </div>
        </div>
      ) : !hasResume ? (
        <div className="rounded-[4px] border border-amber-200 bg-amber-50 p-4 space-y-3">
          <p className="text-xs text-amber-900">
            Complete seu currículo gratuito (leva 2 minutos) para se candidatar com 1 clique:
          </p>
          <Button asChild variant="gold" className="w-full">
            <Link href="/painel/curriculo">Preencher Meu Currículo Agora</Link>
          </Button>
        </div>
      ) : (
        <form onSubmit={handleApply} className="space-y-3">
          <Textarea
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Mensagem opcional de apresentação ao recrutador..."
          />
          <Button type="submit" variant="gold" className="w-full" disabled={loading}>
            <Send className="h-4 w-4" />
            {loading ? "Enviando..." : "Enviar Meu Currículo pela Plataforma"}
          </Button>
        </form>
      )}

      {(waHref || contactEmail) && (
        <div className="border-t border-slate-100 pt-4 space-y-2">
          <p className="text-xs font-semibold uppercase text-slate-400">
            Candidatura Direta Alternativa
          </p>
          {waHref && (
            <Button asChild variant="whatsapp" className="w-full">
              <a href={waHref} target="_blank" rel="noopener noreferrer">
                <MessageCircle className="h-4 w-4" />
                Candidatar-se via WhatsApp
              </a>
            </Button>
          )}
          {contactEmail && (
            <Button asChild variant="outline" className="w-full">
              <a
                href={`mailto:${contactEmail}?subject=${encodeURIComponent(
                  `Candidatura: ${jobTitle} (Banco de Negócios)`
                )}`}
              >
                <Mail className="h-4 w-4" />
                Enviar por E-mail ({contactEmail})
              </a>
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
