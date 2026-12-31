import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { bulkImportRowSchema } from "@/lib/bulk-import";
import { PLANS } from "@/lib/constants";
import { checkRateLimit, getSafeErrorMessage, isOriginAllowed } from "@/lib/security";
import { isSupabaseConfigured } from "@/lib/utils";
import type { PlanTier } from "@/lib/types";

const importRequestSchema = z.object({
  items: z.array(bulkImportRowSchema).min(1).max(200),
});

export async function POST(request: NextRequest) {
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

  if (!checkRateLimit(`import:${user.id}`, 10, 60_000)) {
    return NextResponse.json(
      { error: "Import rate limit reached. Please wait a minute." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = importRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid import payload. Check your rows and try again." },
      { status: 400 }
    );
  }

  // Resolve restaurant strictly from authenticated user's session (never trust client restaurant_id)
  const [restRes, subRes] = await Promise.all([
    supabase
      .from("restaurants")
      .select("id")
      .eq("owner_id", user.id)
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle(),
    supabase.from("subscriptions").select("plan, status").eq("owner_id", user.id).maybeSingle(),
  ]);

  if (!restRes.data) {
    return NextResponse.json(
      { error: "Create your restaurant profile in Settings before importing items." },
      { status: 400 }
    );
  }

  const restaurantId = restRes.data.id;
  const planTier: PlanTier =
    subRes.data?.status === "active" && subRes.data?.plan ? (subRes.data.plan as PlanTier) : "free";
  const plan = PLANS[planTier];

  const [existingCatsRes, existingItemsCountRes] = await Promise.all([
    supabase
      .from("menu_categories")
      .select("id, name, sort_order")
      .eq("restaurant_id", restaurantId),
    supabase
      .from("menu_items")
      .select("id", { count: "exact", head: true })
      .eq("restaurant_id", restaurantId),
  ]);

  const existingCats = existingCatsRes.data || [];
  const existingItemCount = existingItemsCountRes.count || 0;

  if (existingItemCount + parsed.data.items.length > plan.limits.items) {
    return NextResponse.json(
      {
        error: `Plan limit exceeded: you have ${existingItemCount} items and your ${plan.name} plan allows up to ${plan.limits.items} total items.`,
      },
      { status: 400 }
    );
  }

  const categoryMap = new Map<string, string>();
  for (const cat of existingCats) {
    categoryMap.set(cat.name.trim().toLowerCase(), cat.id);
  }

  let nextCatOrder = existingCats.length + 1;
  let nextItemOrder = existingItemCount + 1;
  let createdCategories = 0;
  let createdItems = 0;
  const failed: Array<{ name: string; error: string }> = [];

  for (const row of parsed.data.items) {
    const catKey = row.category.trim().toLowerCase();
    let categoryId = categoryMap.get(catKey);

    if (!categoryId) {
      if (categoryMap.size >= plan.limits.categories) {
        failed.push({
          name: row.name,
          error: `Category limit (${plan.limits.categories}) reached on ${plan.name} plan.`,
        });
        continue;
      }

      const { data: newCat, error: catErr } = await supabase
        .from("menu_categories")
        .insert({
          restaurant_id: restaurantId,
          name: row.category.trim(),
          sort_order: nextCatOrder++,
        })
        .select("id")
        .single();

      if (catErr || !newCat) {
        failed.push({
          name: row.name,
          error: getSafeErrorMessage(catErr, "Failed to create category."),
        });
        continue;
      }

      const newCatId: string = newCat.id;
      categoryId = newCatId;
      categoryMap.set(catKey, newCatId);
      createdCategories += 1;
    }

    const { data: insertedItem, error: itemErr } = await supabase
      .from("menu_items")
      .insert({
        restaurant_id: restaurantId,
        category_id: categoryId,
        name: row.name,
        description: row.description || null,
        price_inr: row.price_inr,
        dietary_type: row.dietary_type,
        is_available: row.is_available,
        sort_order: nextItemOrder++,
      })
      .select("id")
      .single();

    if (itemErr || !insertedItem) {
      failed.push({
        name: row.name,
        error: getSafeErrorMessage(itemErr, "Failed to insert menu item."),
      });
      continue;
    }

    createdItems += 1;

    const translations: Array<{
      restaurant_id: string;
      locale: "te" | "hi";
      entity_type: "item";
      entity_id: string;
      name: string;
    }> = [];

    if (row.name_te) {
      translations.push({
        restaurant_id: restaurantId,
        locale: "te",
        entity_type: "item",
        entity_id: insertedItem.id,
        name: row.name_te,
      });
    }
    if (row.name_hi) {
      translations.push({
        restaurant_id: restaurantId,
        locale: "hi",
        entity_type: "item",
        entity_id: insertedItem.id,
        name: row.name_hi,
      });
    }

    if (translations.length > 0) {
      await supabase
        .from("restaurant_translations")
        .upsert(translations, { onConflict: "restaurant_id,locale,entity_type,entity_id" });
    }
  }

  return NextResponse.json(
    {
      ok: true,
      createdCategories,
      createdItems,
      failed,
    },
    { status: 201, headers: { "Cache-Control": "no-store, private" } }
  );
}
