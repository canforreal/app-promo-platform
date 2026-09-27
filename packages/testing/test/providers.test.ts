import { describe, expect, it } from "vitest";
import { mailAddress, mailSubject, mailTemplateId } from "@app-promo/shared";

import {
  FakeMailProvider,
  FakePaymentProvider,
  FakeStorageProvider,
} from "../src/index.ts";

describe("provider test doubles", () => {
  it("keeps fake storage deterministic and isolated in memory", async () => {
    const storage = new FakeStorageProvider();
    const source = Uint8Array.from([1, 2, 3]);
    await storage.put("private/test.bin", source);
    source[0] = 9;

    expect(await storage.get("private/test.bin")).toEqual(
      Uint8Array.from([1, 2, 3]),
    );
  });

  it("captures mail without network traffic", async () => {
    const mail = new FakeMailProvider();
    const result = await mail.send({
      data: { verificationCode: "test-only" },
      subject: mailSubject("Verify your account"),
      templateId: mailTemplateId("account.verify.v1"),
      to: mailAddress("user@example.com"),
    });

    expect(result).toEqual({ messageId: "fake-mail-1" });
    expect(mail.messages).toHaveLength(1);
  });

  it("uses idempotency keys in the deterministic fake payment provider", async () => {
    const payments = new FakePaymentProvider();
    const request = {
      amount: { amountMinor: 1000, currency: "TRY" },
      idempotencyKey: "payment-attempt-1",
      referenceId: "order-1",
    } as const;

    const first = await payments.createPayment(request);
    const repeated = await payments.createPayment(request);

    expect(repeated).toEqual(first);
    expect(
      await payments.refund({
        idempotencyKey: "refund-1",
        providerPaymentId: first.providerPaymentId,
      }),
    ).toMatchObject({ status: "refunded" });
  });
});
