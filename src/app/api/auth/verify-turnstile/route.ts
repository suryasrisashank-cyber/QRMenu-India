import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, isOriginAllowed } from "@/lib/security";

const bodySchema = z.object({
  token: z.string().optional().default(""),
});

export async function POST(request: NextRequest) {
  if (!isOriginAllowed(request.headers.get("origin"))) {
    return NextResponse.json({ ok: false, error: "Origin not allowed." }, { status: 403 });
  }

  const ip =
    request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-forwarded-for") ||
    "local";
  if (!checkRateLimit(`turnstile:${ip}`, 30, 60_000)) {
    return NextResponse.json(
      { ok: false, error: "Too many attempts. Please wait a minute." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const secretKey = process.env.TURNSTILE_SECRET_KEY;

  // Graceful local dev skip when Turnstile secret is not configured
  if (!secretKey) {
    return NextResponse.json({ ok: true, skipped: true });
  }

  if (!parsed.data.token) {
    return NextResponse.json(
      { ok: false, error: "Please complete the human verification check." },
      { status: 400 }
    );
  }

  try {
    const formData = new URLSearchParams();
    formData.append("secret", secretKey);
    formData.append("response", parsed.data.token);
    if (ip && ip !== "local") {
      formData.append("remoteip", ip);
    }

    const verifyRes = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: formData.toString(),
    });

    const outcome = (await verifyRes.json()) as { success?: boolean };
    if (!outcome.success) {
      return NextResponse.json(
        { ok: false, error: "Human verification failed. Please retry." },
        { status: 403 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Could not verify challenge. Please retry." },
      { status: 502 }
    );
  }
}
