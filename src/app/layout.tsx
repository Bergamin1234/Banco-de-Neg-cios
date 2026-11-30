import type { Metadata } from "next";
import "./globals.css";
import { AuthSessionProvider } from "@/components/providers/session-provider";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
  title: {
    default: "Banco de Negócios — Diretório Empresarial, Banners e Banco de Currículos",
    template: "%s | Banco de Negócios",
  },
  description:
    "Rede empresarial e fraterna para divulgação de empresas de Irmãos, promoções em destaque e banco 100% gratuito de currículos e vagas para Maçons, DeMolays, Filhas de Jó e Comunidade.",
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "Banco de Negócios",
    title: "Banco de Negócios — Empresas, Promoções e Carreiras",
    description:
      "Encontre empresas de confiança, divulgue seu negócio no WhatsApp e Instagram e acesse o banco gratuito de currículos e vagas.",
    images: ["/seed/banner-hero-1.svg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900 antialiased">
        <AuthSessionProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </AuthSessionProvider>
      </body>
    </html>
  );
}
