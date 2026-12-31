import { describe, expect, it } from "vitest";
import {
  checkRateLimit,
  getSafeErrorMessage,
  getSafeRedirectPath,
  verifyImageMagicBytes,
} from "@/lib/security";

describe("security helpers", () => {
  it("verifies JPEG and PNG magic bytes and rejects spoofed files", () => {
    const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);
    const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
    const fake = new Uint8Array([0x3c, 0x73, 0x63, 0x72, 0x69, 0x70, 0x74, 0x3e, 0, 0, 0, 0]);

    expect(verifyImageMagicBytes(jpeg, "image/jpeg")).toBe(true);
    expect(verifyImageMagicBytes(png, "image/png")).toBe(true);
    expect(verifyImageMagicBytes(fake, "image/jpeg")).toBe(false);
    expect(verifyImageMagicBytes(fake, "image/png")).toBe(false);
  });

  it("rate limits excessive requests in the same window", () => {
    const key = `test-limit-${Date.now()}`;
    expect(checkRateLimit(key, 2, 10_000)).toBe(true);
    expect(checkRateLimit(key, 2, 10_000)).toBe(true);
    expect(checkRateLimit(key, 2, 10_000)).toBe(false);
  });

  it("sanitizes raw database errors", () => {
    expect(getSafeErrorMessage(new Error("duplicate key value violates unique constraint"))).toContain(
      "already exists"
    );
    expect(getSafeErrorMessage(new Error("new row violates row-level security policy"))).toContain(
      "permission"
    );
  });

  it("blocks open-redirect paths and allows safe internal paths", () => {
    expect(getSafeRedirectPath("/dashboard/menu")).toBe("/dashboard/menu");
    expect(getSafeRedirectPath("/reset-password")).toBe("/reset-password");
    expect(getSafeRedirectPath("https://evil.example/phish")).toBe("/dashboard");
    expect(getSafeRedirectPath("//evil.example")).toBe("/dashboard");
    expect(getSafeRedirectPath("/\\evil.example")).toBe("/dashboard");
    expect(getSafeRedirectPath("/dashboard\r\nSet-Cookie: evil=1")).toBe("/dashboard");
    expect(getSafeRedirectPath(null)).toBe("/dashboard");
  });
});
