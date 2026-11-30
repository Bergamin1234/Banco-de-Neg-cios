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
    <Card className="group flex flex-col justify-between overflow-hidden transition-all hover:shadow-md hover:border-[#0F2544]/30">
      <CardContent className="p-5 space-y-4">
        <div className="flex items-start gap-3.5">
          <Link href={`/empresas/${business.slug}`} className="shrink-0">
            {business.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={business.logoUrl}
                alt={business.name}
                className="h-14 w-14 rounded-xl object-cover border border-slate-200 bg-[#0F2544]"
              />
            ) : (
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#0F2544] text-[#C9A227] font-bold text-lg">
                {initials}
              </div>
            )}
          </Link>

          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge variant="secondary" className="text-[11px]">
                {business.category.name}
              </Badge>
              {business.featured && (
                <Badge variant="gold" className="text-[11px]">
                  <Star className="h-3 w-3 fill-current" />
                  Destaque
                </Badge>
              )}
            </div>

            <Link
              href={`/empresas/${business.slug}`}
              className="block font-bold text-base text-[#0F2544] group-hover:text-[#193B68] line-clamp-1"
            >
              {business.name}
            </Link>

            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-slate-400" />
                {business.city}/{business.state}
              </span>
              {business.user?.isVerifiedBrother && (
                <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Irmão Verificado
                </span>
              )}
            </div>
          </div>
        </div>

        <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed">
          {business.headline || business.description}
        </p>
      </CardContent>

      <CardFooter className="p-4 pt-0 flex items-center gap-2 border-t border-slate-100 mt-auto bg-slate-50/50">
        <div className="pt-3 flex items-center gap-2 w-full">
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
            className="inline-flex h-8 items-center justify-center rounded-md border border-slate-300 bg-white px-3 text-xs font-medium text-[#0F2544] hover:bg-slate-100 transition-colors"
          >
            Ver Perfil
          </Link>
        </div>
      </CardFooter>
    </Card>
  );
}
