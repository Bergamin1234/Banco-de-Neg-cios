"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, Download, Smartphone, Square, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatInstagramHandle, formatPhoneBR } from "@/lib/utils";

export interface SocialCardBusinessProps {
  name: string;
  categoryName: string;
  headline?: string | null;
  whatsapp: string;
  instagram?: string | null;
  city: string;
  state: string;
  logoUrl?: string | null;
}

type CardFormat = "FEED" | "STORIES";
type CardTheme = "NAVY_GOLD" | "ROYAL_WHITE" | "DARK_PRESTIGE";

const THEMES: Record<
  CardTheme,
  {
    label: string;
    bgStart: string;
    bgEnd: string;
    accent: string;
    textPrimary: string;
    textSecondary: string;
    cardSurface: string;
  }
> = {
  NAVY_GOLD: {
    label: "Azul Marinho & Dourado (Oficial)",
    bgStart: "#08162B",
    bgEnd: "#163766",
    accent: "#C9A227",
    textPrimary: "#FFFFFF",
    textSecondary: "#CBD5E1",
    cardSurface: "rgba(255,255,255,0.07)",
  },
  DARK_PRESTIGE: {
    label: "Noite Institucional & Ouro",
    bgStart: "#090D16",
    bgEnd: "#0F2544",
    accent: "#DFBE4B",
    textPrimary: "#FFFFFF",
    textSecondary: "#E2E8F0",
    cardSurface: "rgba(201,162,39,0.10)",
  },
  ROYAL_WHITE: {
    label: "Clássico Claro Corporativo",
    bgStart: "#F8FAFC",
    bgEnd: "#E2E8F0",
    accent: "#0F2544",
    textPrimary: "#0F2544",
    textSecondary: "#334155",
    cardSurface: "#FFFFFF",
  },
};

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length >= maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function SocialCardGenerator({
  business,
  businessesList,
}: {
  business: SocialCardBusinessProps;
  businessesList?: (SocialCardBusinessProps & { id: string })[];
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [selectedBusiness, setSelectedBusiness] = useState<SocialCardBusinessProps>(business);
  const [format, setFormat] = useState<CardFormat>("FEED");
  const [themeKey, setThemeKey] = useState<CardTheme>("NAVY_GOLD");
  const [customHeadline, setCustomHeadline] = useState(
    business.headline ||
      "Atendimento de excelência, confiança e condições especiais para nossa rede."
  );
  const [customCta, setCustomCta] = useState("Chame no WhatsApp e solicite seu orçamento");
  const [copiedCaption, setCopiedCaption] = useState(false);

  useEffect(() => {
    setSelectedBusiness(business);
    setCustomHeadline(
      business.headline ||
        "Atendimento de excelência, confiança e condições especiais para nossa rede."
    );
  }, [business]);

  const width = 1080;
  const height = format === "FEED" ? 1080 : 1920;
  const theme = THEMES[themeKey];
  const igHandle = formatInstagramHandle(selectedBusiness.instagram);
  const formattedWhatsapp = formatPhoneBR(selectedBusiness.whatsapp);

  useEffect(() => {
    let cancelled = false;

    async function renderCard() {
      const canvas = canvasRef.current;
      if (!canvas) return;
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // 1. Fundo Gradiente
      const grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, theme.bgStart);
      grad.addColorStop(1, theme.bgEnd);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Ornamentos geométricos discretos
      ctx.save();
      ctx.strokeStyle = themeKey === "ROYAL_WHITE" ? "rgba(15,37,68,0.12)" : "rgba(201,162,39,0.22)";
      ctx.lineWidth = 3;
      drawRoundedRect(ctx, 44, 44, width - 88, height - 88, 40);
      ctx.stroke();

      ctx.fillStyle = themeKey === "ROYAL_WHITE" ? "rgba(201,162,39,0.10)" : "rgba(201,162,39,0.07)";
      ctx.beginPath();
      ctx.arc(width - 120, 140, 260, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(120, height - 160, 220, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      const isStories = format === "STORIES";
      const topY = isStories ? 170 : 110;

      // 2. Badge de Categoria no Topo
      const catText = selectedBusiness.categoryName.toUpperCase();
      ctx.font = "bold 26px Arial, sans-serif";
      const badgeW = Math.min(width - 180, ctx.measureText(catText).width + 72);
      const badgeX = (width - badgeW) / 2;
      ctx.fillStyle = themeKey === "ROYAL_WHITE" ? "#0F2544" : "#C9A227";
      drawRoundedRect(ctx, badgeX, topY, badgeW, 56, 28);
      ctx.fill();

      ctx.fillStyle = themeKey === "ROYAL_WHITE" ? "#FFFFFF" : "#0F2544";
      ctx.textAlign = "center";
      ctx.fillText(catText, width / 2, topY + 37);

      // 3. Logo da Empresa (ou Iniciais)
      const logoSize = isStories ? 250 : 190;
      const logoY = topY + (isStories ? 115 : 85);
      const logoX = (width - logoSize) / 2;

      let logoDrawn = false;
      if (selectedBusiness.logoUrl) {
        try {
          const img = new Image();
          img.crossOrigin = "anonymous";
          await new Promise<void>((resolve, reject) => {
            img.onload = () => resolve();
            img.onerror = () => reject();
            img.src = selectedBusiness.logoUrl!;
          });
          if (!cancelled) {
            ctx.save();
            drawRoundedRect(ctx, logoX, logoY, logoSize, logoSize, 38);
            ctx.clip();
            ctx.drawImage(img, logoX, logoY, logoSize, logoSize);
            ctx.restore();

            ctx.strokeStyle = "#C9A227";
            ctx.lineWidth = 5;
            drawRoundedRect(ctx, logoX, logoY, logoSize, logoSize, 38);
            ctx.stroke();
            logoDrawn = true;
          }
        } catch {
          logoDrawn = false;
        }
      }

      if (!logoDrawn) {
        ctx.fillStyle = "#0F2544";
        drawRoundedRect(ctx, logoX, logoY, logoSize, logoSize, 38);
        ctx.fill();
        ctx.strokeStyle = "#C9A227";
        ctx.lineWidth = 5;
        ctx.stroke();

        const initials = selectedBusiness.name
          .split(" ")
          .slice(0, 2)
          .map((w) => w[0])
          .join("")
          .toUpperCase();
        ctx.fillStyle = "#C9A227";
        ctx.font = `bold ${Math.round(logoSize * 0.38)}px Arial, sans-serif`;
        ctx.textAlign = "center";
        ctx.fillText(initials, width / 2, logoY + logoSize * 0.63);
      }

      // 4. Nome da Empresa
      let cursorY = logoY + logoSize + (isStories ? 95 : 72);
      ctx.fillStyle = theme.textPrimary;
      ctx.font = `bold ${isStories ? 58 : 50}px Arial, sans-serif`;
      ctx.textAlign = "center";
      const nameLines = wrapCanvasText(ctx, selectedBusiness.name, width - 160, 2);
      for (const line of nameLines) {
        ctx.fillText(line, width / 2, cursorY);
        cursorY += isStories ? 68 : 58;
      }

      // Cidade / UF
      ctx.fillStyle = themeKey === "ROYAL_WHITE" ? "#8A6D14" : "#DFBE4B";
      ctx.font = "600 28px Arial, sans-serif";
      ctx.fillText(
        `${selectedBusiness.city} • ${selectedBusiness.state}`,
        width / 2,
        cursorY + 10
      );
      cursorY += isStories ? 90 : 62;

      // 5. Frase de Destaque
      ctx.fillStyle = theme.textSecondary;
      ctx.font = `400 ${isStories ? 38 : 32}px Arial, sans-serif`;
      const headlineLines = wrapCanvasText(ctx, `"${customHeadline}"`, width - 180, isStories ? 4 : 3);
      for (const line of headlineLines) {
        ctx.fillText(line, width / 2, cursorY);
        cursorY += isStories ? 52 : 44;
      }

      // 6. Bloco de Contatos (WhatsApp + Instagram)
      const contactBoxH = igHandle ? (isStories ? 250 : 185) : isStories ? 165 : 125;
      const contactBoxY = height - (isStories ? 430 : 285);
      ctx.fillStyle = theme.cardSurface;
      drawRoundedRect(ctx, 96, contactBoxY, width - 192, contactBoxH, 28);
      ctx.fill();
      ctx.strokeStyle =
        themeKey === "ROYAL_WHITE" ? "rgba(15,37,68,0.15)" : "rgba(255,255,255,0.16)";
      ctx.lineWidth = 2;
      ctx.stroke();

      // CTA
      ctx.fillStyle = themeKey === "ROYAL_WHITE" ? "#0F2544" : "#DFBE4B";
      ctx.font = "bold 25px Arial, sans-serif";
      ctx.fillText(customCta.toUpperCase(), width / 2, contactBoxY + 46);

      // WhatsApp
      ctx.fillStyle = theme.textPrimary;
      ctx.font = `bold ${isStories ? 42 : 36}px Arial, sans-serif`;
      ctx.fillText(`WhatsApp: ${formattedWhatsapp}`, width / 2, contactBoxY + (isStories ? 112 : 98));

      // Instagram
      if (igHandle) {
        ctx.fillStyle = theme.textSecondary;
        ctx.font = `600 ${isStories ? 34 : 30}px Arial, sans-serif`;
        ctx.fillText(
          `Instagram: ${igHandle}`,
          width / 2,
          contactBoxY + (isStories ? 182 : 150)
        );
      }

      // 7. Marca d'água discreta do Banco de Negócios
      ctx.fillStyle = themeKey === "ROYAL_WHITE" ? "#475569" : "rgba(226,232,240,0.75)";
      ctx.font = "600 23px Arial, sans-serif";
      ctx.fillText(
        "Parceiro Oficial • BANCO DE NEGÓCIOS",
        width / 2,
        height - (isStories ? 95 : 68)
      );
    }

    renderCard();
    return () => {
      cancelled = true;
    };
  }, [selectedBusiness, format, themeKey, customHeadline, customCta, width, height, theme, igHandle, formattedWhatsapp]);

  function handleDownloadPng() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL("image/png", 1.0);
    const a = document.createElement("a");
    const slugSafe = selectedBusiness.name
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-");
    a.href = dataUrl;
    a.download = `card-${slugSafe}-${format === "FEED" ? "1080x1080" : "1080x1920"}.png`;
    a.click();
  }

  const suggestedCaption = `Conheça ${selectedBusiness.name} (${selectedBusiness.categoryName} em ${selectedBusiness.city}/${selectedBusiness.state})!\n\n${customHeadline}\n\n📲 WhatsApp: ${formattedWhatsapp}${
    igHandle ? `\n📸 Instagram: ${igHandle}` : ""
  }\n🤝 Parceiro Oficial do Banco de Negócios`;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-xl">
          <Sparkles className="h-5 w-5 text-[#C9A227]" />
          <span>Gerador de Artes para Instagram & WhatsApp</span>
        </CardTitle>
        <CardDescription>
           Baixe em alta definição nos formatos oficiais <strong>Feed (1080x1080)</strong> e{" "}
          <strong>Stories / Status WhatsApp (1080x1920)</strong> prontos para publicar.
        </CardDescription>
      </CardHeader>

      <CardContent className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Controles */}
        <div className="lg:col-span-6 space-y-5">
          {businessesList && businessesList.length > 0 && (
            <div className="space-y-1.5">
              <Label>Selecionar Empresa Cadastrada</Label>
              <select
                className="flex h-10 w-full rounded-[4px] border border-slate-300 bg-white px-3 text-sm"
                onChange={(e) => {
                  const found = businessesList.find((b) => b.id === e.target.value);
                  if (found) {
                    setSelectedBusiness(found);
                    setCustomHeadline(
                      found.headline ||
                        "Atendimento de excelência, confiança e condições especiais para nossa rede."
                    );
                  }
                }}
              >
                {businessesList.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} ({b.city}/{b.state})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="space-y-2">
            <Label>Formato da Arte</Label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setFormat("FEED")}
                className={`flex items-center justify-center gap-2 rounded-[4px] border p-3 text-sm font-semibold transition-all cursor-pointer ${
                  format === "FEED"
                    ? "border-[#0F2544] bg-[#0F2544] text-white"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                <Square className="h-4 w-4" />
                Feed (1080x1080)
              </button>

              <button
                type="button"
                onClick={() => setFormat("STORIES")}
                className={`flex items-center justify-center gap-2 rounded-[4px] border p-3 text-sm font-semibold transition-all cursor-pointer ${
                  format === "STORIES"
                    ? "border-[#0F2544] bg-[#0F2544] text-white"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                <Smartphone className="h-4 w-4" />
                Stories / Status (1080x1920)
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Tema Visual</Label>
            <select
              value={themeKey}
              onChange={(e) => setThemeKey(e.target.value as CardTheme)}
              className="flex h-10 w-full rounded-[4px] border border-slate-300 bg-white px-3 text-sm"
            >
              {Object.entries(THEMES).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <Label>Frase de Destaque no Card</Label>
            <Textarea
              rows={3}
              value={customHeadline}
              onChange={(e) => setCustomHeadline(e.target.value)}
              maxLength={160}
            />
          </div>

          <div className="space-y-1.5">
            <Label>Chamada para Ação (CTA)</Label>
            <Input
              value={customCta}
              onChange={(e) => setCustomCta(e.target.value)}
              maxLength={52}
            />
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <Button type="button" variant="gold" size="lg" className="flex-1" onClick={handleDownloadPng}>
              <Download className="h-4 w-4" />
              Baixar PNG {format === "FEED" ? "1080x1080" : "1080x1920"}
            </Button>
          </div>

          <div className="rounded-[4px] border border-slate-200 bg-slate-50 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase text-slate-500">
                Legenda Pronta para Copiar
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  navigator.clipboard.writeText(suggestedCaption);
                  setCopiedCaption(true);
                  setTimeout(() => setCopiedCaption(false), 2500);
                }}
              >
                {copiedCaption ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedCaption ? "Legenda Copiada" : "Copiar Legenda"}
              </Button>
            </div>
            <pre className="text-xs text-slate-700 whitespace-pre-wrap font-sans leading-relaxed">
              {suggestedCaption}
            </pre>
          </div>
        </div>

        {/* Pré-visualização em Tempo Real */}
        <div className="lg:col-span-6 flex flex-col items-center justify-center rounded-[4px] border border-slate-200 bg-slate-100/80 p-6">
          <div className="text-xs font-semibold text-slate-500 mb-3">
            Pré-visualização Oficial ({width}x{height}px)
          </div>
          <canvas
            ref={canvasRef}
            className={`rounded-[4px] shadow-xs border border-slate-300 bg-[#0F2544] ${
              format === "FEED" ? "w-full max-w-[380px] aspect-square" : "w-full max-w-[290px] aspect-[9/16]"
            }`}
          />
        </div>
      </CardContent>
    </Card>
  );
}
