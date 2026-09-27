import { describe, expect, it } from "vitest";

import { mailAddress, mailSubject, mailTemplateId } from "../src/index.ts";

describe("mail provider value types", () => {
  it("normalizes a valid address", () => {
    expect(mailAddress("User@Example.com")).toBe("user@example.com");
  });

  it.each(["invalid", " user@example.com ", "a@b", "a\nb@example.com"])(
    "rejects unsafe address %j",
    (value) => expect(() => mailAddress(value)).toThrow(TypeError),
  );

  it("rejects empty or header-injection subjects", () => {
    expect(() => mailSubject("")).toThrow(TypeError);
    expect(() => mailSubject("Subject\r\nBcc: attacker@example.com")).toThrow(
      TypeError,
    );
  });

  it("accepts only stable template identifiers", () => {
    expect(mailTemplateId("account.email-verification.v1")).toBe(
      "account.email-verification.v1",
    );
    expect(() => mailTemplateId("../template")).toThrow(TypeError);
  });
});
