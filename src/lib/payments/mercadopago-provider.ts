import { ChargeOutput, CreateChargeInput, PaymentProvider, WebhookParseResult } from "./types";

export class MercadoPagoPaymentProvider implements PaymentProvider {
  readonly name = "MERCADOPAGO" as const;

  private get accessToken() {
    return process.env.MERCADOPAGO_ACCESS_TOKEN || "";
  }

  async createPixCharge(input: CreateChargeInput): Promise<ChargeOutput> {
    if (!this.accessToken) {
      throw new Error("MERCADOPAGO_ACCESS_TOKEN não configurado no ambiente.");
    }

    const res = await fetch("https://api.mercadopago.com/v1/payments", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.accessToken}`,
        "X-Idempotency-Key": input.paymentId,
      },
      body: JSON.stringify({
        transaction_amount: Number((input.amountCents / 100).toFixed(2)),
        description: input.description,
        payment_method_id: "pix",
        external_reference: input.paymentId,
        payer: {
          email: input.customer.email,
          first_name: input.customer.name,
        },
      }),
    });

    if (!res.ok) {
      throw new Error("Falha ao criar pagamento PIX no Mercado Pago.");
    }

    const data = await res.json();
    const txData = data.point_of_interaction?.transaction_data ?? {};

    return {
      provider: "MERCADOPAGO",
      externalId: String(data.id),
      pixQrCode: txData.qr_code_base64 ? `data:image/png;base64,${txData.qr_code_base64}` : "",
      pixCopyPaste: txData.qr_code || "",
      invoiceUrl: txData.ticket_url,
    };
  }

  async parseWebhook(req: Request, rawBody: string): Promise<WebhookParseResult> {
    const secret = process.env.MERCADOPAGO_WEBHOOK_SECRET;
    const headerSecret = req.headers.get("x-webhook-secret") || req.headers.get("x-signature");
    if (!secret || !headerSecret) {
      return { valid: false, paid: false };
    }

    try {
      const payload = JSON.parse(rawBody);
      const externalId = String(payload.data?.id || "");
      if (!externalId || !this.accessToken) {
        return { valid: true, paid: false };
      }

      const checkRes = await fetch(`https://api.mercadopago.com/v1/payments/${externalId}`, {
        headers: { Authorization: `Bearer ${this.accessToken}` },
      });
      if (!checkRes.ok) return { valid: true, paid: false };
      const paymentInfo = await checkRes.json();

      return {
        valid: true,
        paid: paymentInfo.status === "approved",
        externalId,
        paymentReferenceId: paymentInfo.external_reference,
      };
    } catch {
      return { valid: false, paid: false };
    }
  }
}
