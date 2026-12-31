import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

/**
 * Future Razorpay Webhook Scaffold — DISABLED by default during MVP launch.
 * Do NOT set RAZORPAY_ENABLED=true until merchant approval, webhook secret configuration,
 * idempotency handling, and real transaction testing are complete.
 */
export async function POST(request: NextRequest) {
  if (process.env.RAZORPAY_ENABLED !== "true") {
    return NextResponse.json(
      {
        error: "Automated Razorpay payments are not active. Upgrades use manual verification.",
      },
      { status: 503 }
    );
  }

  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  const signature = request.headers.get("x-razorpay-signature");

  if (!secret || !signature) {
    return NextResponse.json({ error: "Missing webhook signature or configuration." }, { status: 400 });
  }

  const rawBody = await request.text();
  const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");

  const sigBuf = Buffer.from(signature, "utf8");
  const expBuf = Buffer.from(expected, "utf8");
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 401 });
  }

  // Verified webhook payload processing goes here with idempotency_key checks on public.payment_records
  return NextResponse.json({ received: true }, { status: 200 });
}
