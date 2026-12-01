import Link from "next/link";
import { MapPin, ShieldCheck, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { BusinessInstagramButton, BusinessWhatsAppButton } from "@/components/social-actions";

export interface BusinessCardData {
  id: string;
  name: string;
  slug: string;
  headline?: string | null;
  description: string;
  logoUrl?: string | null;
  whatsapp: string;
  instagram?: string | null;
  city: string;
  state: string;
  featured: boolean;
  category: { name: string; slug: string };
  user?: { isVerifiedBrother: boolean; loja?: string | null };
}

export function BusinessCard({ business }: { business: BusinessCardData }) {
  const initials = business.name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  return (
    <Card className="flex flex-col justify-between border-t-2 border-t-[#0F2544] hover:border-[#0F2544] transition-colors">
      <CardContent className="p-5 space-y-3.5">
        <div className="flex items-start gap-3.5">
          <Link href={`/empresas/${business.slug}`} className="shrink-0">
            {business.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={business.logoUrl}
                alt={business.name}
                className="h-14 w-14 rounded-[4px] object-cover border border-slate-300 bg-[#0F2544]"
              />
            ) : (
              <div className="flex h-14 w-14 items-center justify-center rounded-[4px] bg-[#0F2544] text-[#C9A227] font-bold text-base border border-[#C9A227]/40">
                {initials}
              </div>
            )}
          </Link>

          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge variant="secondary">{business.category.name}</Badge>
              {business.featured && (
                <Badge variant="gold">
                  <Star className="h-3 w-3 fill-current" />
                  Destaque
                </Badge>
              )}
            </div>

            <Link
              href={`/empresas/${business.slug}`}
              className="block font-bold text-base text-[#0F2544] hover:underline line-clamp-1"
            >
              {business.name}
            </Link>

            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-slate-400" />
                {business.city}/{business.state}
              </span>
              {business.user?.isVerifiedBrother && (
                <span className="inline-flex items-center gap-1 text-emerald-800 font-semibold">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Verificado
                </span>
              )}
            </div>
          </div>
        </div>

        <p className="text-sm text-slate-700 line-clamp-2 leading-relaxed">
          {business.headline || business.description}
        </p>
      </CardContent>

      <CardFooter className="p-4 pt-3 flex items-center gap-2 border-t border-slate-200 bg-[#F8FAFC]">
        <BusinessWhatsAppButton
          businessId={business.id}
          businessName={business.name}
          whatsapp={business.whatsapp}
          size="sm"
          className="flex-1"
          label="WhatsApp"
        />
        {business.instagram && (
          <BusinessInstagramButton
            businessId={business.id}
            instagram={business.instagram}
            size="sm"
          />
        )}
        <Link
          href={`/empresas/${business.slug}`}
          className="inline-flex h-8 items-center justify-center rounded-[3px] border border-slate-300 bg-white px-3 text-xs font-semibold text-[#0F2544] hover:bg-[#EEF2F6] transition-colors"
        >
          Ver Ficha
        </Link>
      </CardFooter>
    </Card>
  );
}
