import { ChargeOutput, CreateChargeInput, PaymentProvider, WebhookParseResult } from "./types";

export class AsaasPaymentProvider implements PaymentProvider {
  readonly name = "ASAAS" as const;

  private get baseUrl() {
    return process.env.ASAAS_API_URL || "https://sandbox.asaas.com/api/v3";
  }

  private get apiKey() {
    return process.env.ASAAS_API_KEY || "";
  }

  async createPixCharge(input: CreateChargeInput): Promise<ChargeOutput> {
    if (!this.apiKey) {
      throw new Error("ASAAS_API_KEY não configurada no ambiente.");
    }

    // 1. Cria ou recupera cliente no Asaas
    const customerRes = await fetch(`${this.baseUrl}/customers`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        access_token: this.apiKey,
      },
      body: JSON.stringify({
        name: input.customer.name,
        email: input.customer.email,
        mobilePhone: input.customer.phone || undefined,
      }),
    });

    if (!customerRes.ok) {
      throw new Error("Falha ao registrar cliente no Asaas.");
    }
    const customer = await customerRes.json();

    // 2. Cria cobrança PIX
    const dueDate = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000)
      .toISOString()
      .split("T")[0];

    const paymentRes = await fetch(`${this.baseUrl}/payments`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        access_token: this.apiKey,
      },
      body: JSON.stringify({
        customer: customer.id,
        billingType: "PIX",
        value: Number((input.amountCents / 100).toFixed(2)),
        dueDate,
        description: input.description,
        externalReference: input.paymentId,
      }),
    });

    if (!paymentRes.ok) {
      throw new Error("Falha ao gerar cobrança PIX no Asaas.");
    }
    const payment = await paymentRes.json();

    // 3. Obtém QR Code PIX
    const qrRes = await fetch(`${this.baseUrl}/payments/${payment.id}/pixQrCode`, {
      headers: { access_token: this.apiKey },
    });
    const qr = qrRes.ok ? await qrRes.json() : {};

    return {
      provider: "ASAAS",
      externalId: payment.id,
      pixQrCode: qr.encodedImage ? `data:image/png;base64,${qr.encodedImage}` : "",
      pixCopyPaste: qr.payload || "",
      invoiceUrl: payment.invoiceUrl,
    };
  }

  async parseWebhook(req: Request, rawBody: string): Promise<WebhookParseResult> {
    const token = req.headers.get("asaas-access-token");
    const expected = process.env.ASAAS_WEBHOOK_TOKEN;
    if (!expected || token !== expected) {
      return { valid: false, paid: false };
    }

    try {
      const body = JSON.parse(rawBody);
      const paidEvents = new Set(["PAYMENT_RECEIVED", "PAYMENT_CONFIRMED"]);
      return {
        valid: true,
        paid: paidEvents.has(body.event),
        externalId: body.payment?.id,
        paymentReferenceId: body.payment?.externalReference,
      };
    } catch {
      return { valid: false, paid: false };
    }
  }
}
