import type {
  CreatePaymentRequest,
  PaymentProvider,
  PaymentResult,
  PaymentWebhookEvent,
  RefundPaymentRequest,
} from "@app-promo/billing";

export class FakePaymentProvider implements PaymentProvider {
  private readonly payments = new Map<string, PaymentResult>();
  private sequence = 0;
  private webhookEvent: PaymentWebhookEvent | undefined;

  async createPayment(request: CreatePaymentRequest): Promise<PaymentResult> {
    const existing = this.payments.get(request.idempotencyKey);
    if (existing) {
      return existing;
    }
    this.sequence += 1;
    const result: PaymentResult = {
      providerPaymentId: `fake-payment-${this.sequence}`,
      status: "pending",
    };
    this.payments.set(request.idempotencyKey, result);
    return result;
  }

  async getPaymentStatus(providerPaymentId: string): Promise<PaymentResult> {
    const result = [...this.payments.values()].find(
      (payment) => payment.providerPaymentId === providerPaymentId,
    );
    if (!result) {
      throw new Error("Fake payment was not found.");
    }
    return result;
  }

  async refund(request: RefundPaymentRequest): Promise<PaymentResult> {
    const current = await this.getPaymentStatus(request.providerPaymentId);
    const refunded = { ...current, status: "refunded" as const };
    for (const [key, payment] of this.payments) {
      if (payment.providerPaymentId === request.providerPaymentId) {
        this.payments.set(key, refunded);
      }
    }
    return refunded;
  }

  async verifyWebhook(): Promise<PaymentWebhookEvent> {
    if (!this.webhookEvent) {
      throw new Error("No fake webhook event was configured.");
    }
    return this.webhookEvent;
  }

  setWebhookEvent(event: PaymentWebhookEvent): void {
    this.webhookEvent = event;
  }
}
