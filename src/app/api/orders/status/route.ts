import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { checkRateLimit } from "@/lib/security";
import { isSupabaseConfigured } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const code = (request.nextUrl.searchParams.get("code") || "").trim();
  if (!code || !/^QR-[A-Z0-9]{6}$/i.test(code)) {
    return NextResponse.json({ error: "Enter a valid order code (e.g. QR-AB12CD)." }, { status: 400 });
  }

  const ip =
    request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-forwarded-for") ||
    "anon";
  if (!checkRateLimit(`order-status:${ip}`, 30, 60_000)) {
    return NextResponse.json({ error: "Too many status checks." }, { status: 429 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Order tracking unavailable." }, { status: 503 });
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.rpc("get_public_order_status", { p_order_code: code });

  if (error || !data) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  return NextResponse.json(
    { ok: true, order: data },
    { status: 200, headers: { "Cache-Control": "no-store, private" } }
  );
}
