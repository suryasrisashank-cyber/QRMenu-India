import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { adminRecordPaymentSchema } from "@/lib/validation";
import { getSafeErrorMessage, isOriginAllowed } from "@/lib/security";
import { isSupabaseConfigured } from "@/lib/utils";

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

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, is_suspended")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile || profile.role !== "admin" || profile.is_suspended) {
    return NextResponse.json({ error: "Admin privileges required." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = adminRecordPaymentSchema.safeParse(body);
  if (!parsed.success) {
    const firstMsg = parsed.error.issues[0]?.message || "Invalid payment details.";
    return NextResponse.json({ error: firstMsg }, { status: 400 });
  }

  const startsIso = new Date(`${parsed.data.starts_at}T00:00:00.000Z`).toISOString();
  const expiresIso = new Date(`${parsed.data.expires_at}T23:59:59.000Z`).toISOString();

  if (Number.isNaN(Date.parse(startsIso)) || Number.isNaN(Date.parse(expiresIso))) {
    return NextResponse.json({ error: "Invalid start or expiry date." }, { status: 400 });
  }

  const { data: payment, error: payErr } = await supabase
    .from("payment_records")
    .insert({
      owner_id: parsed.data.owner_id,
      plan: parsed.data.plan,
      amount_inr: parsed.data.amount_inr,
      payment_method: "manual_upi",
      reference_id: parsed.data.reference_id,
      status: "verified",
      verified_by: user.id,
      verified_at: new Date().toISOString(),
      notes: parsed.data.notes || null,
    })
    .select("*")
    .single();

  if (payErr) {
    return NextResponse.json(
      { error: getSafeErrorMessage(payErr, "Failed to record payment.") },
      { status: 400 }
    );
  }

  const { error: subErr } = await supabase.from("subscriptions").upsert(
    {
      owner_id: parsed.data.owner_id,
      plan: parsed.data.plan,
      status: "active",
      starts_at: startsIso,
      expires_at: expiresIso,
      notes: parsed.data.notes || `Manual UPI ref: ${parsed.data.reference_id}`,
      updated_by: user.id,
    },
    { onConflict: "owner_id" }
  );

  if (subErr) {
    return NextResponse.json(
      { error: getSafeErrorMessage(subErr, "Payment saved, but subscription update failed.") },
      { status: 500 }
    );
  }

  return NextResponse.json(
    { ok: true, payment },
    { status: 201, headers: { "Cache-Control": "no-store, private" } }
  );
}
