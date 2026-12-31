import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { adminToggleSuspendSchema, adminUpdatePlanSchema } from "@/lib/validation";
import { isSupabaseConfigured } from "@/lib/utils";
import { isOriginAllowed } from "@/lib/security";

async function assertServerAdmin() {
  if (!isSupabaseConfigured()) {
    return { ok: false as const, status: 503, error: "Supabase not configured." };
  }
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false as const, status: 401, error: "Authentication required." };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, is_suspended")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile || profile.role !== "admin" || profile.is_suspended) {
    return { ok: false as const, status: 403, error: "Admin privileges required." };
  }

  return { ok: true as const, supabase, adminId: user.id };
}

export async function PATCH(request: NextRequest) {
  if (!isOriginAllowed(request.headers.get("origin"))) {
    return NextResponse.json({ error: "Origin not allowed." }, { status: 403 });
  }

  const auth = await assertServerAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const suspendParsed = adminToggleSuspendSchema.safeParse(body);
  if (suspendParsed.success) {
    const { error } = await auth.supabase
      .from("restaurants")
      .update({ is_suspended: suspendParsed.data.is_suspended })
      .eq("id", suspendParsed.data.restaurant_id);
    if (error) return NextResponse.json({ error: "Failed to update status." }, { status: 500 });
    return NextResponse.json({ ok: true });
  }

  const planParsed = adminUpdatePlanSchema.safeParse(body);
  if (planParsed.success) {
    const { error } = await auth.supabase.from("subscriptions").upsert(
      {
        owner_id: planParsed.data.owner_id,
        plan: planParsed.data.plan,
        status: planParsed.data.status,
        notes: planParsed.data.notes || null,
        updated_by: auth.adminId,
      },
      { onConflict: "owner_id" }
    );
    if (error) return NextResponse.json({ error: "Failed to assign plan." }, { status: 500 });
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Unsupported admin action." }, { status: 400 });
}
