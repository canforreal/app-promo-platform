export interface PaymentAmount {
  readonly amountMinor: number;
  readonly currency: string;
}

export type PaymentStatus =
  "pending" | "succeeded" | "failed" | "cancelled" | "refunded";

export interface CreatePaymentRequest {
  readonly amount: PaymentAmount;
  readonly idempotencyKey: string;
  readonly referenceId: string;
}

export interface RefundPaymentRequest {
  readonly amount?: PaymentAmount;
  readonly idempotencyKey: string;
  readonly providerPaymentId: string;
}

export interface PaymentResult {
  readonly providerPaymentId: string;
  readonly status: PaymentStatus;
}

export interface VerifyWebhookRequest {
  readonly body: Uint8Array;
  readonly headers: Readonly<Record<string, string | undefined>>;
}

export interface PaymentWebhookEvent {
  readonly eventId: string;
  readonly providerPaymentId: string;
  readonly status: PaymentStatus;
}

export interface PaymentProvider {
  createPayment(request: CreatePaymentRequest): Promise<PaymentResult>;
  getPaymentStatus(providerPaymentId: string): Promise<PaymentResult>;
  refund(request: RefundPaymentRequest): Promise<PaymentResult>;
  verifyWebhook(request: VerifyWebhookRequest): Promise<PaymentWebhookEvent>;
}
