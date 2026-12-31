import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createOrderSchema } from "@/lib/validation";
import { checkRateLimit, getSafeErrorMessage, isOriginAllowed } from "@/lib/security";
import { isSupabaseConfigured } from "@/lib/utils";

export async function POST(request: NextRequest) {
  if (!isOriginAllowed(request.headers.get("origin"))) {
    return NextResponse.json({ error: "Origin not allowed." }, { status: 403 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Ordering service is unavailable." }, { status: 503 });
  }

  const ip =
    request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-forwarded-for") ||
    "anon";
  if (!checkRateLimit(`order:${ip}`, 15, 60_000)) {
    return NextResponse.json(
      { error: "Too many order attempts. Please wait a minute." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = createOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid order details." },
      { status: 400 }
    );
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.rpc("place_customer_order", {
    p_restaurant_slug: parsed.data.restaurant_slug,
    p_table_number: parsed.data.is_takeaway ? "" : parsed.data.table_number || "",
    p_is_takeaway: parsed.data.is_takeaway,
    p_customer_name: parsed.data.customer_name || "",
    p_customer_note: parsed.data.customer_note || "",
    p_payment_method: parsed.data.payment_method,
    p_idempotency_key: parsed.data.idempotency_key,
    p_items: parsed.data.items,
  });

  if (error) {
    return NextResponse.json(
      { error: getSafeErrorMessage(error, "Could not place order. Please check item availability.") },
      { status: 400 }
    );
  }

  return NextResponse.json(
    { ok: true, order: data },
    { status: 201, headers: { "Cache-Control": "no-store, private" } }
  );
}
