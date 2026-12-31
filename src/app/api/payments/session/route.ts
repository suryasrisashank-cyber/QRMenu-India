import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { getPlanAmountInr, PAYMENT_WINDOW_MS } from "@/lib/constants";
import { buildUpiPaymentUri, generatePaymentReference } from "@/lib/upi";
import { checkRateLimit, getSafeErrorMessage, isOriginAllowed } from "@/lib/security";
import { isSupabaseConfigured } from "@/lib/utils";

const sessionSchema = z.object({
  plan: z.enum(["starter", "pro", "business"]),
  billing_cycle: z.enum(["monthly", "annual"]).default("monthly"),
});

export async function POST(request: NextRequest) {
  if (!isOriginAllowed(request.headers.get("origin"))) {
    return NextResponse.json({ error: "Origin not allowed." }, { status: 403 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase not configured." }, { status: 503 });
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  if (!checkRateLimit(`pay-session:${user.id}`, 10, 60_000)) {
    return NextResponse.json(
      { error: "Too many payment sessions started. Please wait a minute." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = sessionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Select a valid paid plan." }, { status: 400 });
  }

  // Strictly compute INR amount on the server (never trust client price)
  const amountInr = getPlanAmountInr(parsed.data.plan, parsed.data.billing_cycle);
  if (amountInr <= 0) {
    return NextResponse.json({ error: "Invalid plan amount." }, { status: 400 });
  }

  const referenceId = generatePaymentReference();
  const upiUri = buildUpiPaymentUri({ amountInr, referenceId });
  const expiresAt = new Date(Date.now() + PAYMENT_WINDOW_MS).toISOString();

  // Require server-side service role to insert into payment_records (RLS blocks direct owner writes)
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return NextResponse.json(
      {
        error:
          "Server payment session storage requires SUPABASE_SERVICE_ROLE_KEY to be set in environment variables.",
      },
      { status: 503 }
    );
  }

  try {
    const admin = createAdminSupabaseClient();
    const { data, error } = await admin
      .from("payment_records")
      .insert({
        owner_id: user.id,
        plan: parsed.data.plan,
        amount_inr: amountInr,
        billing_cycle: parsed.data.billing_cycle,
        payment_method: "manual_upi",
        reference_id: referenceId,
        upi_uri: upiUri,
        expires_at: expiresAt,
        status: "pending",
      })
      .select("id, plan, amount_inr, billing_cycle, reference_id, upi_uri, expires_at, status, created_at")
      .single();

    if (error) {
      return NextResponse.json(
        { error: getSafeErrorMessage(error, "Could not create payment session.") },
        { status: 400 }
      );
    }

    await admin.from("payment_audit_logs").insert({
      payment_id: data.id,
      owner_id: user.id,
      actor_id: user.id,
      action: "session_created",
      previous_status: null,
      new_status: "pending",
      amount_inr: amountInr,
      reference_id: referenceId,
      metadata: {
        plan: parsed.data.plan,
        billing_cycle: parsed.data.billing_cycle,
        expires_at: expiresAt,
      },
    });

    return NextResponse.json(
      { ok: true, session: data },
      { status: 201, headers: { "Cache-Control": "no-store, private" } }
    );
  } catch {
    return NextResponse.json({ error: "Failed to initialize payment session." }, { status: 500 });
  }
}
