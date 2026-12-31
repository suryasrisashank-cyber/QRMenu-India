import { NextResponse } from "next/server";

// Simple in-memory sliding window limiter (per worker isolate).
// Documented upgrade path: Cloudflare Rate Limiting binding / Durable Objects for multi-region strict limits.
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

export function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const entry = rateBuckets.get(key);
  if (!entry || now > entry.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxRequests) {
    return false;
  }
  entry.count += 1;
  return true;
}

export function getAllowedOrigins(): string[] {
  const envOrigins = process.env.ALLOWED_ORIGINS || "";
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const combined = [appUrl, ...envOrigins.split(",")]
    .map((o) => o.trim().replace(/\/+$/, ""))
    .filter(Boolean);
  return Array.from(new Set(combined));
}

export function isOriginAllowed(origin: string | null): boolean {
  if (!origin) return true; // Same-origin or non-browser request
  const normalized = origin.trim().replace(/\/+$/, "");
  return getAllowedOrigins().includes(normalized);
}

export function applyCorsHeaders(response: NextResponse, origin: string | null): NextResponse {
  if (origin && isOriginAllowed(origin)) {
    response.headers.set("Access-Control-Allow-Origin", origin);
    response.headers.set("Vary", "Origin");
  }
  return response;
}

/**
 * Validates actual file magic bytes so renamed executables cannot bypass MIME checks.
 */
export function verifyImageMagicBytes(bytes: Uint8Array, mimeType: string): boolean {
  if (bytes.length < 12) return false;
  // JPEG: FF D8 FF
  if (mimeType === "image/jpeg") {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (mimeType === "image/png") {
    return (
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    );
  }
  // WebP: RIFF....WEBP
  if (mimeType === "image/webp") {
    return (
      bytes[0] === 0x52 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x46 &&
      bytes[8] === 0x57 &&
      bytes[9] === 0x45 &&
      bytes[10] === 0x42 &&
      bytes[11] === 0x50
    );
  }
  return false;
}

export function getSafeErrorMessage(err: unknown, fallback = "Something went wrong."): string {
  if (err && typeof err === "object" && "message" in err && typeof err.message === "string") {
    const msg = err.message;
    // Do not leak Postgres internals or stack traces
    if (msg.includes("duplicate key value")) return "This record already exists. Try a different value.";
    if (msg.includes("row-level security")) return "You do not have permission to perform this action.";
    if (msg.length < 140 && !msg.includes("SELECT ") && !msg.includes("INSERT ")) return msg;
  }
  return fallback;
}

/**
 * Validates internal redirect targets (`next` query param) to prevent open redirects.
 * Rejects absolute URLs, protocol-relative URLs (`//evil.com`), backslashes (`/\evil.com`),
 * and control characters.
 */
export function getSafeRedirectPath(raw: string | null | undefined, fallback = "/dashboard"): string {
  if (!raw || typeof raw !== "string") return fallback;
  const trimmed = raw.trim();
  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.includes("\\") ||
    /[\r\n\t]/.test(trimmed)
  ) {
    return fallback;
  }
  return trimmed;
}
