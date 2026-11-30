"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, ExternalLink, MessageCircle } from "lucide-react";
import { InstagramIcon } from "@/components/icons";
import { buildInstagramUrl, buildWhatsAppLink } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export interface PublicBannerItem {
  id: string;
  title: string;
  subtitle?: string | null;
  imageUrl: string;
  mobileImageUrl?: string | null;
  targetUrl?: string | null;
  whatsappNumber?: string | null;
  whatsappMessage?: string | null;
  instagramHandle?: string | null;
}

function trackBanner(type: "BANNER_VIEW" | "BANNER_CLICK", id: string) {
  fetch("/api/track", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type, id }),
    keepalive: true,
  }).catch(() => {});
}

function resolveBannerHref(banner: PublicBannerItem): string {
  if (banner.whatsappNumber) {
    const msg =
      banner.whatsappMessage ||
      `Olá! Vi o banner "${banner.title}" no Banco de Negócios e gostaria de saber mais.`;
    return buildWhatsAppLink(banner.whatsappNumber, msg);
  }
  if (banner.instagramHandle) {
    return buildInstagramUrl(banner.instagramHandle);
  }
  return banner.targetUrl || "/empresas";
}

export function HeroBannerCarousel({ banners }: { banners: PublicBannerItem[] }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (banners.length === 0) return;
    const current = banners[index];
    if (current) {
      trackBanner("BANNER_VIEW", current.id);
    }
  }, [index, banners]);

  useEffect(() => {
    if (banners.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % banners.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [banners.length]);

  if (banners.length === 0) return null;

  const active = banners[index];
  const primaryHref = resolveBannerHref(active);

  return (
    <section className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-6">
      <div className="relative overflow-hidden rounded-2xl border border-[#C9A227]/30 bg-institutional-gradient shadow-md">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
          <div className="p-6 sm:p-10 lg:col-span-7 space-y-4 text-white">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#C9A227] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#0F2544]">
              Destaque Patrocinado
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold leading-tight">
              {active.title}
            </h2>
            {active.subtitle && (
              <p className="text-sm sm:text-base text-slate-200 max-w-xl leading-relaxed">
                {active.subtitle}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Button
                asChild
                variant="gold"
                size="lg"
                onClick={() => trackBanner("BANNER_CLICK", active.id)}
              >
                <a href={primaryHref} target="_blank" rel="noopener noreferrer">
                  {active.whatsappNumber ? (
                    <>
                      <MessageCircle className="h-4 w-4" />
                      Falar no WhatsApp
                    </>
                  ) : (
                    <>
                      <ExternalLink className="h-4 w-4" />
                      Acessar Oferta
                    </>
                  )}
                </a>
              </Button>

              {active.instagramHandle && (
                <Button
                  asChild
                  variant="instagram"
                  size="lg"
                  onClick={() => trackBanner("BANNER_CLICK", active.id)}
                >
                  <a
                    href={buildInstagramUrl(active.instagramHandle)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <InstagramIcon className="h-4 w-4" />
                    {active.instagramHandle}
                  </a>
                </Button>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 h-48 sm:h-64 lg:h-80 w-full relative bg-[#09172B]/50">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={active.imageUrl}
              alt={active.title}
              className="h-full w-full object-cover object-left"
            />
          </div>
        </div>

        {banners.length > 1 && (
          <div className="absolute bottom-3 right-4 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIndex((prev) => (prev - 1 + banners.length) % banners.length)}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-black/40 text-white hover:bg-black/60 cursor-pointer"
              aria-label="Banner anterior"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-1.5 px-1">
              {banners.map((b, i) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setIndex(i)}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    i === index ? "w-6 bg-[#C9A227]" : "w-2 bg-white/40"
                  }`}
                  aria-label={`Ir para banner ${i + 1}`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => setIndex((prev) => (prev + 1) % banners.length)}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-black/40 text-white hover:bg-black/60 cursor-pointer"
              aria-label="Próximo banner"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

export function PromoBannerSlot({
  banner,
  label = "Publicidade em Destaque",
}: {
  banner?: PublicBannerItem | null;
  label?: string;
}) {
  useEffect(() => {
    if (banner?.id) {
      trackBanner("BANNER_VIEW", banner.id);
    }
  }, [banner?.id]);

  if (!banner) return null;
  const href = resolveBannerHref(banner);

  return (
    <div className="rounded-2xl overflow-hidden border border-[#C9A227]/40 bg-institutional-gradient text-white shadow-sm">
      <div className="flex flex-col md:flex-row items-center justify-between gap-6 p-6 sm:p-8">
        <div className="space-y-2 max-w-2xl">
          <span className="inline-block rounded-full bg-[#C9A227]/20 border border-[#C9A227]/50 px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#DFBE4B]">
            {label}
          </span>
          <h3 className="text-xl sm:text-2xl font-bold">{banner.title}</h3>
          {banner.subtitle && <p className="text-sm text-slate-200">{banner.subtitle}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0 w-full md:w-auto">
          <Button
            asChild
            variant="gold"
            size="lg"
            className="w-full sm:w-auto"
            onClick={() => trackBanner("BANNER_CLICK", banner.id)}
          >
            <a href={href} target="_blank" rel="noopener noreferrer">
              <MessageCircle className="h-4 w-4" />
              Aproveitar Condição
            </a>
          </Button>
          {banner.instagramHandle && (
            <Button
              asChild
              variant="instagram"
              size="lg"
              className="w-full sm:w-auto"
              onClick={() => trackBanner("BANNER_CLICK", banner.id)}
            >
              <a
                href={buildInstagramUrl(banner.instagramHandle)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <InstagramIcon className="h-4 w-4" />
                {banner.instagramHandle}
              </a>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
