import { describe, expect, it } from "vitest";
import {
  buildUpiPaymentUri,
  generatePaymentReference,
  isValidUtrNumber,
} from "@/lib/upi";
import { getPlanAmountInr, MERCHANT_UPI_ID } from "@/lib/constants";

describe("UPI subscription payment helpers", () => {
  it("generates unique QRM- prefixed references", () => {
    const a = generatePaymentReference();
    const b = generatePaymentReference();
    expect(a).toMatch(/^QRM-[A-Z0-9]{8}$/);
    expect(b).toMatch(/^QRM-[A-Z0-9]{8}$/);
    expect(a).not.toBe(b);
  });

  it("builds a valid NPCI UPI payment URI with dynamic exact amount", () => {
    const uri = buildUpiPaymentUri({
      amountInr: 99,
      referenceId: "QRM-TEST1234",
    });
    expect(uri).toContain("upi://pay?");
    expect(uri).toContain(`pa=${encodeURIComponent(MERCHANT_UPI_ID)}`);
    expect(uri).toContain("pn=QRMenu+India");
    expect(uri).toContain("am=99.00");
    expect(uri).toContain("cu=INR");
    expect(uri).toContain("tn=QRM-TEST1234");
  });

  it("rejects zero or negative UPI payment amounts", () => {
    expect(() =>
      buildUpiPaymentUri({ amountInr: 0, referenceId: "QRM-ZERO0001" })
    ).toThrow();
    expect(() =>
      buildUpiPaymentUri({ amountInr: -50, referenceId: "QRM-NEG00001" })
    ).toThrow();
  });

  it("computes accurate monthly and annual INR prices for all 4 plans", () => {
    expect(getPlanAmountInr("free", "monthly")).toBe(0);
    expect(getPlanAmountInr("free", "annual")).toBe(0);
    expect(getPlanAmountInr("starter", "monthly")).toBe(99);
    expect(getPlanAmountInr("starter", "annual")).toBe(990);
    expect(getPlanAmountInr("pro", "monthly")).toBe(299);
    expect(getPlanAmountInr("pro", "annual")).toBe(2990);
    expect(getPlanAmountInr("business", "monthly")).toBe(599);
    expect(getPlanAmountInr("business", "annual")).toBe(5990);
  });

  it("validates Indian UPI UTR / reference numbers properly", () => {
    expect(isValidUtrNumber("412345678901")).toBe(true);
    expect(isValidUtrNumber("UTR2026ABC123")).toBe(true);
    expect(isValidUtrNumber(" 412345678901 ")).toBe(true);
    expect(isValidUtrNumber("1234")).toBe(false);
    expect(isValidUtrNumber("bad utr with spaces")).toBe(false);
    expect(isValidUtrNumber("utr<script>")).toBe(false);
  });
});
