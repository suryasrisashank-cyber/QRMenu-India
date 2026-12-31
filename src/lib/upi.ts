import { MERCHANT_UPI_ID, MERCHANT_UPI_NAME } from "./constants";

/**
 * Generates a unique, human-readable subscription payment reference ID.
 */
export function generatePaymentReference(): string {
  const rand =
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID().replace(/-/g, "").slice(0, 8).toUpperCase()
      : Math.random().toString(36).slice(2, 10).toUpperCase();
  return `QRM-${rand}`;
}

/**
 * Builds a genuine NPCI-compliant UPI payment URI with dynamic exact amount:
 *   upi://pay?pa=qrmenuind@naviaxis&pn=QRMenu%20India&am=99.00&cu=INR&tn=QRM-XXXXXXXX
 */
export function buildUpiPaymentUri(options: {
  amountInr: number;
  referenceId: string;
  upiId?: string;
  payeeName?: string;
}): string {
  const pa = (options.upiId || MERCHANT_UPI_ID).trim();
  const pn = (options.payeeName || MERCHANT_UPI_NAME).trim();
  const am = Number(options.amountInr).toFixed(2);
  const tn = options.referenceId.trim().slice(0, 50);

  if (!Number.isFinite(options.amountInr) || options.amountInr <= 0) {
    throw new Error("UPI payment amount must be greater than zero.");
  }

  const params = new URLSearchParams({
    pa,
    pn,
    am,
    cu: "INR",
    tn,
  });

  return `upi://pay?${params.toString()}`;
}

/**
 * Validates an Indian UPI UTR / transaction reference (8–36 alphanumeric characters).
 */
export function isValidUtrNumber(raw: string): boolean {
  const cleaned = raw.trim();
  return /^[a-zA-Z0-9]{8,36}$/.test(cleaned);
}
