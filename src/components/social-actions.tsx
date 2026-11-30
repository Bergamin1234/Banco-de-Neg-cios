"use client";

import { MessageCircle, Share2 } from "lucide-react";
import { InstagramIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { buildInstagramUrl, buildWhatsAppLink, formatInstagramHandle } from "@/lib/utils";

function sendTrack(type: string, id: string) {
  fetch("/api/track", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type, id }),
    keepalive: true,
  }).catch(() => {});
}

export function BusinessWhatsAppButton({
  businessId,
  businessName,
  whatsapp,
  size = "default",
  className,
  label = "Chamar no WhatsApp",
}: {
  businessId: string;
  businessName: string;
  whatsapp: string;
  size?: "default" | "sm" | "lg";
  className?: string;
  label?: string;
}) {
  const message = `Olá! Vi sua empresa ${businessName} no Banco de Negócios e gostaria de mais informações.`;
  const href = buildWhatsAppLink(whatsapp, message);

  return (
    <Button
      asChild
      variant="whatsapp"
      size={size}
      className={className}
      onClick={() => sendTrack("BUSINESS_WHATSAPP", businessId)}
    >
      <a href={href} target="_blank" rel="noopener noreferrer">
        <MessageCircle className="h-4 w-4" />
        <span>{label}</span>
      </a>
    </Button>
  );
}

export function BusinessInstagramButton({
  businessId,
  instagram,
  size = "default",
  className,
  showHandle = false,
}: {
  businessId: string;
  instagram: string;
  size?: "default" | "sm" | "lg" | "icon";
  className?: string;
  showHandle?: boolean;
}) {
  const handle = formatInstagramHandle(instagram);
  if (!handle) return null;
  const href = buildInstagramUrl(instagram);

  return (
    <Button
      asChild
      variant="instagram"
      size={size}
      className={className}
      onClick={() => sendTrack("BUSINESS_INSTAGRAM", businessId)}
    >
      <a href={href} target="_blank" rel="noopener noreferrer" title={`Instagram ${handle}`}>
        <InstagramIcon className="h-4 w-4" />
        {size !== "icon" && <span>{showHandle ? handle : "Instagram"}</span>}
      </a>
    </Button>
  );
}

export function ShareOnWhatsAppButton({
  title,
  path,
  size = "default",
  className,
}: {
  title: string;
  path: string;
  size?: "default" | "sm" | "lg";
  className?: string;
}) {
  function handleShare() {
    const origin =
      typeof window !== "undefined"
        ? window.location.origin
        : process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
    const fullUrl = `${origin}${path}`;
    const text = `Confira *${title}* no Banco de Negócios: ${fullUrl}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  }

  return (
    <Button type="button" variant="outline" size={size} className={className} onClick={handleShare}>
      <Share2 className="h-4 w-4 text-[#16A34A]" />
      <span>Compartilhar no WhatsApp</span>
    </Button>
  );
}
