import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { updateOrderStatusSchema } from "@/lib/validation";
import { getSafeErrorMessage, isOriginAllowed } from "@/lib/security";
import { isSupabaseConfigured } from "@/lib/utils";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isOriginAllowed(request.headers.get("origin"))) {
    return NextResponse.json({ error: "Origin not allowed." }, { status: 403 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase not configured." }, { status: 503 });
  }

  const { id } = await context.params;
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

  const parsed = updateOrderStatusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid order status." }, { status: 400 });
  }

  // RLS enforces that only the owning restaurant's user (or admin) can update this order
  const { data, error } = await supabase
    .from("orders")
    .update({ status: parsed.data.status })
    .eq("id", id)
    .select("id, order_code, status, updated_at")
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      { error: getSafeErrorMessage(error, "Could not update order status.") },
      { status: 400 }
    );
  }

  if (!data) {
    return NextResponse.json({ error: "Order not found or access denied." }, { status: 404 });
  }

  return NextResponse.json(
    { ok: true, order: data },
    { status: 200, headers: { "Cache-Control": "no-store, private" } }
  );
}
