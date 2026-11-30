"use client";

import { Sparkles } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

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

export function SocialCardGenerator({ business }: { business: SocialCardBusinessProps }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-[#C9A227]" />
          <span>Gerador de Artes para Instagram e WhatsApp — {business.name}</span>
        </CardTitle>
        <CardDescription>
          Exporte cards oficiais em 1080x1080 (Feed) e 1080x1920 (Stories e Status do WhatsApp).
        </CardDescription>
      </CardHeader>
      <CardContent className="text-sm text-slate-600">
        Módulo pronto para renderização dos dados de <strong>{business.name}</strong> ({business.categoryName}).
      </CardContent>
    </Card>
  );
}
