import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isOriginAllowed } from "@/lib/security";
import { isSupabaseConfigured } from "@/lib/utils";

const verifySchema = z.object({
  payment_id: z.string().uuid(),
  action: z.enum(["verify", "reject"]),
  notes: z.string().trim().max(400).optional().or(z.literal("")),
});

export async function PATCH(request: NextRequest) {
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

  const parsed = verifySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid verification request." }, { status: 400 });
  }

  const { data: payment, error: findErr } = await supabase
    .from("payment_records")
    .select("id, owner_id, plan, billing_cycle, reference_id, utr_number, status")
    .eq("id", parsed.data.payment_id)
    .maybeSingle();

  if (findErr || !payment) {
    return NextResponse.json({ error: "Payment record not found." }, { status: 404 });
  }

  if (parsed.data.action === "reject") {
    await supabase
      .from("payment_records")
      .update({
        status: "rejected",
        verified_by: user.id,
        verified_at: new Date().toISOString(),
        notes: parsed.data.notes || null,
      })
      .eq("id", payment.id);

    return NextResponse.json({ ok: true, status: "rejected" });
  }

  // Verify & activate subscription strictly server-side
  const days = payment.billing_cycle === "annual" ? 365 : 30;
  const startsAt = new Date();
  const expiresAt = new Date(startsAt.getTime() + days * 24 * 60 * 60 * 1000);

  const { error: payUpdErr } = await supabase
    .from("payment_records")
    .update({
      status: "verified",
      verified_by: user.id,
      verified_at: startsAt.toISOString(),
      notes: parsed.data.notes || null,
    })
    .eq("id", payment.id);

  if (payUpdErr) {
    return NextResponse.json({ error: "Could not mark payment as verified." }, { status: 500 });
  }

  const { error: subErr } = await supabase.from("subscriptions").upsert(
    {
      owner_id: payment.owner_id,
      plan: payment.plan,
      status: "active",
      starts_at: startsAt.toISOString(),
      expires_at: expiresAt.toISOString(),
      notes: `Verified UPI Ref: ${payment.utr_number || payment.reference_id || payment.id}`,
      updated_by: user.id,
    },
    { onConflict: "owner_id" }
  );

  if (subErr) {
    return NextResponse.json(
      { error: "Payment marked verified, but subscription activation failed." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    ok: true,
    status: "verified",
    expires_at: expiresAt.toISOString(),
  });
}
