import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { tableSchema } from "@/lib/validation";
import { getSafeErrorMessage, isOriginAllowed } from "@/lib/security";
import { isSupabaseConfigured } from "@/lib/utils";

async function getOwnedRestaurantId() {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false as const, status: 401, error: "Authentication required." };

  const { data: rest } = await supabase
    .from("restaurants")
    .select("id")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (!rest) return { ok: false as const, status: 400, error: "Create your restaurant profile first." };
  return { ok: true as const, supabase, restaurantId: rest.id };
}

export async function POST(request: NextRequest) {
  if (!isOriginAllowed(request.headers.get("origin"))) {
    return NextResponse.json({ error: "Origin not allowed." }, { status: 403 });
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase not configured." }, { status: 503 });
  }
  const auth = await getOwnedRestaurantId();
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const body = await request.json().catch(() => null);
  const parsed = tableSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid table details." },
      { status: 400 }
    );
  }

  const { data, error } = await auth.supabase
    .from("tables")
    .insert({
      restaurant_id: auth.restaurantId,
      table_number: parsed.data.table_number,
      label: parsed.data.label || null,
      is_active: parsed.data.is_active,
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json(
      { error: getSafeErrorMessage(error, "Could not create table.") },
      { status: 400 }
    );
  }

  return NextResponse.json({ ok: true, table: data }, { status: 201 });
}

const patchTableSchema = z.object({
  id: z.string().uuid(),
  is_active: z.boolean().optional(),
  regenerate_qr: z.boolean().optional(),
});

export async function PATCH(request: NextRequest) {
  if (!isOriginAllowed(request.headers.get("origin"))) {
    return NextResponse.json({ error: "Origin not allowed." }, { status: 403 });
  }
  const auth = await getOwnedRestaurantId();
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const body = await request.json().catch(() => null);
  const parsed = patchTableSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update payload." }, { status: 400 });
  }

  const updates: Record<string, unknown> = {};
  if (typeof parsed.data.is_active === "boolean") updates.is_active = parsed.data.is_active;
  if (parsed.data.regenerate_qr) updates.qr_token = crypto.randomUUID().replace(/-/g, "").slice(0, 16);

  const { data, error } = await auth.supabase
    .from("tables")
    .update(updates)
    .eq("id", parsed.data.id)
    .eq("restaurant_id", auth.restaurantId)
    .select("*")
    .maybeSingle();

  if (error || !data) {
    return NextResponse.json({ error: "Could not update table." }, { status: 400 });
  }

  return NextResponse.json({ ok: true, table: data });
}

export async function DELETE(request: NextRequest) {
  if (!isOriginAllowed(request.headers.get("origin"))) {
    return NextResponse.json({ error: "Origin not allowed." }, { status: 403 });
  }
  const auth = await getOwnedRestaurantId();
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const id = request.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing table id." }, { status: 400 });

  const { error } = await auth.supabase
    .from("tables")
    .delete()
    .eq("id", id)
    .eq("restaurant_id", auth.restaurantId);

  if (error) {
    return NextResponse.json({ error: "Could not delete table." }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}
