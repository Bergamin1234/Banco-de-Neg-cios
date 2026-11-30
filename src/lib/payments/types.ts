export interface CreateChargeInput {
  paymentId: string;
  amountCents: number;
  description: string;
  customer: {
    name: string;
    email: string;
    phone?: string | null;
  };
  paymentMethod?: "PIX" | "CREDIT_CARD";
  interval?: "MONTHLY" | "YEARLY";
}

export interface ChargeOutput {
  provider: "MOCK" | "ASAAS" | "MERCADOPAGO";
  externalId: string;
  pixQrCode: string;
  pixCopyPaste: string;
  invoiceUrl?: string;
}

export interface WebhookParseResult {
  valid: boolean;
  paid: boolean;
  externalId?: string;
  paymentReferenceId?: string;
}

export interface PaymentProvider {
  readonly name: "MOCK" | "ASAAS" | "MERCADOPAGO";
  createPixCharge(input: CreateChargeInput): Promise<ChargeOutput>;
  parseWebhook(req: Request, rawBody: string): Promise<WebhookParseResult>;
}
