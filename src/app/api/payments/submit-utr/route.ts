import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { isValidUtrNumber } from "@/lib/upi";
import { isOriginAllowed } from "@/lib/security";
import { isSupabaseConfigured } from "@/lib/utils";

const submitUtrSchema = z.object({
  payment_id: z.string().uuid(),
  utr_number: z.string().trim().min(8).max(36),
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

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = submitUtrSchema.safeParse(body);
  if (!parsed.success || !isValidUtrNumber(parsed.data.utr_number)) {
    return NextResponse.json(
      { error: "Enter a valid UPI UTR / transaction reference (8–36 alphanumeric characters)." },
      { status: 400 }
    );
  }

  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return NextResponse.json(
      { error: "Server verification storage is not configured (SUPABASE_SERVICE_ROLE_KEY missing)." },
      { status: 503 }
    );
  }

  const admin = createAdminSupabaseClient();
  const { data: payment, error: findErr } = await admin
    .from("payment_records")
    .select("id, owner_id, status, expires_at")
    .eq("id", parsed.data.payment_id)
    .eq("owner_id", user.id)
    .maybeSingle();

  if (findErr || !payment) {
    return NextResponse.json({ error: "Payment session not found." }, { status: 404 });
  }

  if (payment.status !== "pending") {
    return NextResponse.json(
      { error: `Cannot submit UTR for a payment in "${payment.status}" state.` },
      { status: 400 }
    );
  }

  // Strictly enforce 5-minute window on the server
  if (payment.expires_at && Date.now() > Date.parse(payment.expires_at)) {
    await admin
      .from("payment_records")
      .update({ status: "expired" })
      .eq("id", payment.id)
      .eq("owner_id", user.id);

    return NextResponse.json(
      { error: "This 5-minute payment session has expired. Please start a new session." },
      { status: 410 }
    );
  }

  // Set status to pending_verification — NEVER auto-activate subscription here!
  const { data: updated, error: updErr } = await admin
    .from("payment_records")
    .update({
      utr_number: parsed.data.utr_number.trim(),
      status: "pending_verification",
    })
    .eq("id", payment.id)
    .eq("owner_id", user.id)
    .select("id, reference_id, utr_number, status, expires_at")
    .single();

  if (updErr) {
    return NextResponse.json({ error: "Could not save UTR reference." }, { status: 500 });
  }

  return NextResponse.json(
    {
      ok: true,
      payment: updated,
      message:
        "UTR submitted! Your payment is now Pending Verification. Your plan activates once an admin confirms receipt.",
    },
    { status: 200, headers: { "Cache-Control": "no-store, private" } }
  );
}
