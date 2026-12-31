import { describe, expect, it } from "vitest";
import {
  computeSubscriptionWindow,
  isSubscriptionExpired,
  normalizeUtr,
  validateManualUpiVerification,
} from "@/lib/payment-verification";

const NOW = new Date("2026-12-31T08:00:00Z");

const baseInput = {
  actorRole: "admin" as const,
  actorSuspended: false,
  paymentStatus: "pending_verification" as const,
  submittedUtr: "650446230813",
  confirmedUtr: "650446230813",
  expectedAmountInr: 99,
  confirmedAmountInr: 99,
  bankTxnDate: "2026-12-31",
  existingVerifiedUtrs: [] as string[],
  now: NOW,
};

describe("manual UPI payment verification rules", () => {
  it("allows valid admin manual verification with exact UTR, amount, and date", () => {
    const res = validateManualUpiVerification(baseInput);
    expect(res).toEqual({ ok: true });
  });

  it("blocks unauthorized owners and suspended admins", () => {
    const ownerRes = validateManualUpiVerification({
      ...baseInput,
      actorRole: "owner",
    });
    expect(ownerRes.ok).toBe(false);
    if (!ownerRes.ok) {
      expect(ownerRes.code).toBe("forbidden");
      expect(ownerRes.httpStatus).toBe(403);
    }

    const suspendedRes = validateManualUpiVerification({
      ...baseInput,
      actorSuspended: true,
    });
    expect(suspendedRes.ok).toBe(false);
    if (!suspendedRes.ok) expect(suspendedRes.httpStatus).toBe(403);
  });

  it("blocks approving the same payment twice or verifying rejected/expired payments", () => {
    for (const status of ["verified", "rejected", "expired", "pending"] as const) {
      const res = validateManualUpiVerification({
        ...baseInput,
        paymentStatus: status,
      });
      expect(res.ok).toBe(false);
      if (!res.ok) {
        expect(res.code).toBe("already_processed");
        expect(res.httpStatus).toBe(409);
      }
    }
  });

  it("rejects mismatched UTRs and normalizes case/whitespace", () => {
    expect(normalizeUtr(" utr2026abc ")).toBe("UTR2026ABC");

    const matchNormalized = validateManualUpiVerification({
      ...baseInput,
      submittedUtr: "utr2026abc",
      confirmedUtr: " UTR2026ABC ",
    });
    expect(matchNormalized).toEqual({ ok: true });

    const mismatch = validateManualUpiVerification({
      ...baseInput,
      confirmedUtr: "999999999999",
    });
    expect(mismatch.ok).toBe(false);
    if (!mismatch.ok) expect(mismatch.code).toBe("utr_mismatch");
  });

  it("rejects duplicate already-verified UTRs", () => {
    const dup = validateManualUpiVerification({
      ...baseInput,
      existingVerifiedUtrs: [" 650446230813 "],
    });
    expect(dup.ok).toBe(false);
    if (!dup.ok) {
      expect(dup.code).toBe("duplicate_utr");
      expect(dup.httpStatus).toBe(409);
    }
  });

  it("rejects incorrect payment amounts", () => {
    const shortPaid = validateManualUpiVerification({
      ...baseInput,
      confirmedAmountInr: 98,
    });
    expect(shortPaid.ok).toBe(false);
    if (!shortPaid.ok) {
      expect(shortPaid.code).toBe("amount_mismatch");
      expect(shortPaid.httpStatus).toBe(400);
    }

    const overPaid = validateManualUpiVerification({
      ...baseInput,
      confirmedAmountInr: 199,
    });
    expect(overPaid.ok).toBe(false);
    if (!overPaid.ok) expect(overPaid.code).toBe("amount_mismatch");
  });

  it("rejects invalid or future bank transaction dates", () => {
    const badFormat = validateManualUpiVerification({
      ...baseInput,
      bankTxnDate: "31-12-2026",
    });
    expect(badFormat.ok).toBe(false);
    if (!badFormat.ok) expect(badFormat.code).toBe("invalid_date");

    const futureDate = validateManualUpiVerification({
      ...baseInput,
      bankTxnDate: "2027-01-10",
    });
    expect(futureDate.ok).toBe(false);
    if (!futureDate.ok) expect(futureDate.code).toBe("invalid_date");
  });

  it("computes monthly/annual subscription activation and extends active same-plan renewals", () => {
    const monthly = computeSubscriptionWindow({
      plan: "starter",
      billingCycle: "monthly",
      now: NOW,
    });
    expect(monthly.days).toBe(30);
    expect(monthly.expiresAt.getTime() - NOW.getTime()).toBe(30 * 24 * 60 * 60 * 1000);

    const annual = computeSubscriptionWindow({
      plan: "pro",
      billingCycle: "annual",
      now: NOW,
    });
    expect(annual.days).toBe(365);

    const activeExpiry = new Date("2027-01-15T08:00:00Z").toISOString();
    const renewed = computeSubscriptionWindow({
      plan: "starter",
      billingCycle: "monthly",
      existingSubscription: {
        plan: "starter",
        status: "active",
        expires_at: activeExpiry,
      },
      now: NOW,
    });
    expect(renewed.expiresAt.getTime() - Date.parse(activeExpiry)).toBe(
      30 * 24 * 60 * 60 * 1000
    );
  });

  it("detects expired paid subscriptions while keeping Free plan non-expiring", () => {
    expect(
      isSubscriptionExpired(
        { plan: "starter", expires_at: "2026-12-01T00:00:00Z" },
        NOW
      )
    ).toBe(true);
    expect(
      isSubscriptionExpired(
        { plan: "starter", expires_at: "2027-01-30T00:00:00Z" },
        NOW
      )
    ).toBe(false);
    expect(
      isSubscriptionExpired({ plan: "free", expires_at: null }, NOW)
    ).toBe(false);
  });
});
