import { NextRequest, NextResponse } from "next/server";
import { analyticsEventSchema } from "@/lib/validation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { checkRateLimit, isOriginAllowed, applyCorsHeaders } from "@/lib/security";
import { isSupabaseConfigured } from "@/lib/utils";

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (!isOriginAllowed(origin)) {
    return NextResponse.json({ error: "Origin not allowed." }, { status: 403 });
  }

  if (process.env.NEXT_PUBLIC_ANALYTICS_ENABLED === "false") {
    return applyCorsHeaders(NextResponse.json({ ok: true, skipped: true }), origin);
  }

  if (!isSupabaseConfigured()) {
    return applyCorsHeaders(NextResponse.json({ ok: true, skipped: true }), origin);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = analyticsEventSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid analytics payload." }, { status: 400 });
  }

  // Deduplicate rapid refreshes per restaurant + cookie/ip bucket (in-memory safeguard)
  const ip = request.headers.get("cf-connecting-ip") || request.headers.get("x-forwarded-for") || "anon";
  const bucketKey = `view:${parsed.data.restaurant_id}:${ip}:${parsed.data.event_type}`;
  if (!checkRateLimit(bucketKey, 5, 60_000)) {
    return applyCorsHeaders(NextResponse.json({ ok: true, throttled: true }), origin);
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.rpc("record_menu_view", {
    p_restaurant_id: parsed.data.restaurant_id,
    p_category_id: parsed.data.category_id ?? null,
    p_event_type: parsed.data.event_type,
  });

  if (error) {
    return applyCorsHeaders(NextResponse.json({ ok: false }, { status: 202 }), origin);
  }

  return applyCorsHeaders(NextResponse.json({ ok: true }), origin);
}
