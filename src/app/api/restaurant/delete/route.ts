import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getSafeErrorMessage, isOriginAllowed } from "@/lib/security";
import { isSupabaseConfigured } from "@/lib/utils";

const deleteSchema = z.object({
  confirm_slug: z.string().trim().min(1, "Please type your restaurant slug to confirm."),
  password: z.string().optional().default(""),
});

export async function DELETE(request: NextRequest) {
  if (!isOriginAllowed(request.headers.get("origin"))) {
    return NextResponse.json({ error: "Origin not allowed." }, { status: 403 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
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

  const parsed = deleteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid confirmation payload." },
      { status: 400 }
    );
  }

  // Strictly look up ONLY the authenticated user's own restaurant
  const { data: restaurant, error: findErr } = await supabase
    .from("restaurants")
    .select("id, slug, owner_id")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (findErr || !restaurant) {
    return NextResponse.json({ error: "Restaurant profile not found." }, { status: 404 });
  }

  if (parsed.data.confirm_slug !== restaurant.slug) {
    return NextResponse.json(
      { error: `Confirmation does not match "${restaurant.slug}".` },
      { status: 400 }
    );
  }

  // Re-authenticate password when provided and user has an email identity
  const hasPasswordIdentity = (user.identities || []).some((id) => id.provider === "email");
  if (hasPasswordIdentity && user.email) {
    if (!parsed.data.password) {
      return NextResponse.json(
        { error: "Enter your account password to confirm permanent deletion." },
        { status: 400 }
      );
    }
    const { error: reauthErr } = await supabase.auth.signInWithPassword({
      email: user.email,
      password: parsed.data.password,
    });
    if (reauthErr) {
      return NextResponse.json(
        { error: "Incorrect password. Deletion cancelled." },
        { status: 403 }
      );
    }
  }

  // Clean up uploaded images inside owner's folder prefix (best-effort)
  try {
    const { data: files } = await supabase.storage
      .from("menu-assets")
      .list(user.id, { limit: 200 });
    if (files && files.length > 0) {
      const paths = files.map((f) => `${user.id}/${f.name}`);
      await supabase.storage.from("menu-assets").remove(paths);
    }
  } catch {
    // Non-blocking storage cleanup; DB deletion still proceeds
  }

  // Delete owner's restaurant (cascades menu_categories, menu_items, translations, analytics, tables)
  const { error: delErr } = await supabase
    .from("restaurants")
    .delete()
    .eq("id", restaurant.id)
    .eq("owner_id", user.id);

  if (delErr) {
    return NextResponse.json(
      { error: getSafeErrorMessage(delErr, "Could not delete restaurant profile.") },
      { status: 500 }
    );
  }

  // Sign out session cleanly after deletion
  await supabase.auth.signOut();

  return NextResponse.json(
    { ok: true, message: "Restaurant profile and menu data permanently deleted." },
    { status: 200, headers: { "Cache-Control": "no-store, private" } }
  );
}
