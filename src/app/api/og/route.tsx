import { ImageResponse } from "next/og";

export const runtime = "edge";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const title = searchParams.get("title") || "Banco de Negócios";
  const subtitle =
    searchParams.get("subtitle") ||
    "Diretório Empresarial de Irmãos, Promoções e Banco Gratuito de Currículos";
  const badge = searchParams.get("badge") || "BANCO DE NEGÓCIOS";
  const location = searchParams.get("location") || "Brasil";

  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "linear-gradient(135deg, #071326 0%, #0F2544 60%, #1B3B6B 100%)",
          padding: "56px 64px",
          color: "#FFFFFF",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              background: "#C9A227",
              color: "#0F2544",
              padding: "10px 24px",
              borderRadius: "999px",
              fontSize: 22,
              fontWeight: 700,
            }}
          >
            {badge}
          </div>
          <div style={{ fontSize: 22, color: "#CBD5E1" }}>{location}</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px", maxWidth: "980px" }}>
          <div style={{ fontSize: 54, fontWeight: 800, lineHeight: 1.15 }}>{title}</div>
          <div style={{ fontSize: 28, color: "#E2E8F0", lineHeight: 1.35 }}>{subtitle}</div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "2px solid rgba(201, 162, 39, 0.35)",
            paddingTop: "24px",
          }}
        >
          <div style={{ fontSize: 24, fontWeight: 700, color: "#DFBE4B" }}>
            Banco de Negócios • Rede Empresarial & Carreiras
          </div>
          <div style={{ fontSize: 20, color: "#94A3B8" }}>WhatsApp & Instagram Integrados</div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}
