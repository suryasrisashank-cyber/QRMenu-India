import type { BillingCycle, PaymentStatus, PlanTier, Subscription } from "./types";

export function normalizeUtr(raw: string): string {
  return raw.trim().toUpperCase();
}

export interface VerificationCheckInput {
  actorRole: string | null | undefined;
  actorSuspended: boolean;
  paymentStatus: PaymentStatus;
  submittedUtr: string | null | undefined;
  confirmedUtr: string | null | undefined;
  expectedAmountInr: number;
  confirmedAmountInr: number;
  bankTxnDate: string | null | undefined;
  existingVerifiedUtrs: string[];
  now?: Date;
}

export type VerificationCheckResult =
  | { ok: true }
  | { ok: false; code: string; error: string; httpStatus: number };

/**
 * Pure domain verification rules (mirrors the atomic PostgreSQL RPC
 * `public.admin_verify_upi_payment` for strict client/server validation and testing).
 */
export function validateManualUpiVerification(
  input: VerificationCheckInput
): VerificationCheckResult {
  if (input.actorRole !== "admin" || input.actorSuspended) {
    return {
      ok: false,
      code: "forbidden",
      error: "Admin privileges required.",
      httpStatus: 403,
    };
  }

  if (input.paymentStatus !== "pending_verification") {
    return {
      ok: false,
      code: "already_processed",
      error: `Payment is already in "${input.paymentStatus}" state and cannot be verified again.`,
      httpStatus: 409,
    };
  }

  const submitted = normalizeUtr(input.submittedUtr || "");
  const confirmed = normalizeUtr(input.confirmedUtr || "");

  if (!submitted || !confirmed) {
    return {
      ok: false,
      code: "utr_required",
      error: "Both submitted and confirmed bank UTR references are required.",
      httpStatus: 400,
    };
  }

  if (submitted !== confirmed) {
    return {
      ok: false,
      code: "utr_mismatch",
      error: "Confirmed bank UTR does not match the submitted UTR.",
      httpStatus: 400,
    };
  }

  const expected = Math.round(Number(input.expectedAmountInr) * 100);
  const actual = Math.round(Number(input.confirmedAmountInr) * 100);
  if (!Number.isFinite(actual) || actual !== expected) {
    return {
      ok: false,
      code: "amount_mismatch",
      error: `Confirmed amount must exactly match ₹${(expected / 100).toFixed(2)}.`,
      httpStatus: 400,
    };
  }

  if (!input.bankTxnDate || !/^\d{4}-\d{2}-\d{2}$/.test(input.bankTxnDate)) {
    return {
      ok: false,
      code: "invalid_date",
      error: "Enter a valid bank transaction date (YYYY-MM-DD).",
      httpStatus: 400,
    };
  }

  const txnMs = Date.parse(`${input.bankTxnDate}T00:00:00Z`);
  const nowMs = (input.now || new Date()).getTime();
  const oneDayMs = 24 * 60 * 60 * 1000;
  if (Number.isNaN(txnMs) || txnMs > nowMs + oneDayMs) {
    return {
      ok: false,
      code: "invalid_date",
      error: "Bank transaction date cannot be in the future.",
      httpStatus: 400,
    };
  }

  const duplicate = input.existingVerifiedUtrs.some((u) => normalizeUtr(u) === submitted);
  if (duplicate) {
    return {
      ok: false,
      code: "duplicate_utr",
      error: "This UTR has already been approved for another payment.",
      httpStatus: 409,
    };
  }

  return { ok: true };
}

/**
 * Calculates the activated subscription window.
 * If the owner already has an active paid subscription on the same plan that
 * hasn't expired yet, extends from that expiry date.
 */
export function computeSubscriptionWindow(options: {
  plan: PlanTier;
  billingCycle: BillingCycle;
  existingSubscription?: Pick<Subscription, "plan" | "status" | "expires_at"> | null;
  now?: Date;
}): { startsAt: Date; expiresAt: Date; days: number } {
  const days = options.billingCycle === "annual" ? 365 : 30;
  const startsAt = options.now ? new Date(options.now.getTime()) : new Date();
  const existing = options.existingSubscription;

  if (
    existing &&
    existing.plan === options.plan &&
    existing.status === "active" &&
    existing.expires_at &&
    Date.parse(existing.expires_at) > startsAt.getTime()
  ) {
    const expiresAt = new Date(Date.parse(existing.expires_at) + days * 24 * 60 * 60 * 1000);
    return { startsAt, expiresAt, days };
  }

  const expiresAt = new Date(startsAt.getTime() + days * 24 * 60 * 60 * 1000);
  return { startsAt, expiresAt, days };
}

export function isSubscriptionExpired(
  subscription: Pick<Subscription, "plan" | "expires_at"> | null | undefined,
  now?: Date
): boolean {
  if (!subscription || subscription.plan === "free" || !subscription.expires_at) {
    return false;
  }
  const nowMs = (now || new Date()).getTime();
  return Date.parse(subscription.expires_at) < nowMs;
}
