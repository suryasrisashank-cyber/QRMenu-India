import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { normalizeUtr } from "@/lib/payment-verification";
import { isOriginAllowed } from "@/lib/security";
import { isSupabaseConfigured } from "@/lib/utils";

const verifySchema = z.discriminatedUnion("action", [
  z.object({
    payment_id: z.string().uuid(),
    action: z.literal("verify"),
    confirmed_amount_inr: z.coerce.number().positive(),
    confirmed_utr: z.string().trim().min(8).max(36),
    bank_txn_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    bank_statement_confirmed: z.literal(true),
    notes: z.string().trim().max(400).optional().or(z.literal("")),
  }),
  z.object({
    payment_id: z.string().uuid(),
    action: z.literal("reject"),
    notes: z.string().trim().max(400).optional().or(z.literal("")),
  }),
]);

const CODE_TO_STATUS: Record<string, number> = {
  forbidden: 403,
  not_found: 404,
  already_processed: 409,
  duplicate_utr: 409,
  utr_required: 400,
  utr_mismatch: 400,
  amount_mismatch: 400,
  invalid_date: 400,
  invalid_action: 400,
};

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
    return NextResponse.json(
      {
        error:
          "Please confirm bank statement receipt, exact INR amount, matching UTR, and transaction date.",
      },
      { status: 400 }
    );
  }

  const payload = parsed.data;
  const { data: rpcResult, error: rpcErr } = await supabase.rpc(
    "admin_verify_upi_payment",
    {
      p_payment_id: payload.payment_id,
      p_admin_id: user.id,
      p_action: payload.action,
      p_confirmed_amount_inr:
        payload.action === "verify" ? payload.confirmed_amount_inr : null,
      p_confirmed_utr:
        payload.action === "verify" ? normalizeUtr(payload.confirmed_utr) : null,
      p_bank_txn_date: payload.action === "verify" ? payload.bank_txn_date : null,
      p_notes: payload.notes || null,
    }
  );

  if (rpcErr) {
    return NextResponse.json(
      { error: "Verification transaction failed. No changes were saved." },
      { status: 500 }
    );
  }

  const result = rpcResult as {
    ok?: boolean;
    code?: string;
    error?: string;
    status?: string;
    starts_at?: string;
    expires_at?: string;
  } | null;

  if (!result || !result.ok) {
    const status = (result?.code && CODE_TO_STATUS[result.code]) || 400;
    return NextResponse.json(
      {
        error: result?.error || "Payment verification rejected.",
        code: result?.code || "verification_failed",
      },
      { status }
    );
  }

  return NextResponse.json(
    {
      ok: true,
      status: result.status,
      starts_at: result.starts_at,
      expires_at: result.expires_at,
    },
    { status: 200, headers: { "Cache-Control": "no-store, private" } }
  );
}
