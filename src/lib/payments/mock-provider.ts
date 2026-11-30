import { ChargeOutput, CreateChargeInput, PaymentProvider, WebhookParseResult } from "./types";

function buildMockQrSvgDataUri(code: string, amountCents: number): string {
  const formatted = (amountCents / 100).toFixed(2).replace(".", ",");
  // Deterministic 11x11 pseudo-matrix from code hash
  let hash = 0;
  for (let i = 0; i < code.length; i++) {
    hash = (hash * 31 + code.charCodeAt(i)) >>> 0;
  }

  let rects = "";
  for (let r = 0; r < 11; r++) {
    for (let c = 0; c < 11; c++) {
      const isCorner =
        (r < 3 && c < 3) || (r < 3 && c > 7) || (r > 7 && c < 3);
      const bit = ((hash >> ((r * 11 + c) % 30)) & 1) === 1;
      if (isCorner || bit) {
        rects += `<rect x="${26 + c * 18}" y="${26 + r * 18}" width="15" height="15" rx="2" fill="#0F2544" />`;
      }
    }
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="250" height="280" viewBox="0 0 250 280">
    <rect width="250" height="280" rx="16" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="2"/>
    ${rects}
    <text x="125" y="255" font-family="Arial, sans-serif" font-size="13" font-weight="bold" fill="#0F2544" text-anchor="middle">PIX R$ ${formatted} (MODO DEV)</text>
  </svg>`;

  return `data:image/svg+xml;base64,${Buffer.from(svg, "utf-8").toString("base64")}`;
}

export class MockPaymentProvider implements PaymentProvider {
  readonly name = "MOCK" as const;

  async createPixCharge(input: CreateChargeInput): Promise<ChargeOutput> {
    const externalId = `mock_pix_${input.paymentId}`;
    const amountStr = (input.amountCents / 100).toFixed(2);
    const pixCopyPaste = `00020126580014BR.GOV.BCB.PIX0136bancodenegocios-${input.paymentId.slice(
      0,
      12
    )}520400005303986540${amountStr.length}${amountStr}5802BR5917BANCO DE NEGOCIOS6009SAO PAULO62070503***6304ABCD`;

    return {
      provider: "MOCK",
      externalId,
      pixQrCode: buildMockQrSvgDataUri(externalId, input.amountCents),
      pixCopyPaste,
      invoiceUrl: `/painel/empresa?pagamento=${input.paymentId}`,
    };
  }

  async parseWebhook(req: Request, rawBody: string): Promise<WebhookParseResult> {
    const token = req.headers.get("x-webhook-token");
    const expected = process.env.ASAAS_WEBHOOK_TOKEN || "asaas-webhook-secret-token";
    if (token !== expected) {
      return { valid: false, paid: false };
    }
    try {
      const data = JSON.parse(rawBody);
      return {
        valid: true,
        paid: data.status === "PAID",
        externalId: data.externalId,
        paymentReferenceId: data.paymentId,
      };
    } catch {
      return { valid: false, paid: false };
    }
  }
}
