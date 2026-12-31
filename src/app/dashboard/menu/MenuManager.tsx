"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  Upload,
} from "lucide-react";
import type {
  DietaryType,
  MenuCategory,
  MenuItem,
  PlanTier,
  RestaurantTranslation,
} from "@/lib/types";
import { PLANS } from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";
import { formatINR } from "@/lib/utils";
import { DietaryBadge } from "@/components/DietaryBadge";
import { getSafeErrorMessage } from "@/lib/security";
import { compressImageToWebp } from "@/lib/image-compress";

interface MenuManagerProps {
  restaurantId: string;
  planTier: PlanTier;
  initialCategories: MenuCategory[];
  initialItems: MenuItem[];
  initialTranslations: RestaurantTranslation[];
}

export function MenuManager({
  restaurantId,
  planTier,
  initialCategories,
  initialItems,
  initialTranslations,
}: MenuManagerProps) {
  const router = useRouter();
  const plan = PLANS[planTier];

  const [categories, setCategories] = useState<MenuCategory[]>(initialCategories);
  const [items, setItems] = useState<MenuItem[]>(initialItems);
  const [translations, setTranslations] = useState<RestaurantTranslation[]>(initialTranslations);

  const [catName, setCatName] = useState("");
  const [catNameTe, setCatNameTe] = useState("");
  const [catDesc, setCatDesc] = useState("");
  const [editingCatId, setEditingCatId] = useState<string | null>(null);

  const [itemCatId, setItemCatId] = useState(initialCategories[0]?.id || "");
  const [itemName, setItemName] = useState("");
  const [itemNameTe, setItemNameTe] = useState("");
  const [itemDesc, setItemDesc] = useState("");
  const [itemPrice, setItemPrice] = useState("");
  const [itemDiet, setItemDiet] = useState<DietaryType>("veg");
  const [itemImageUrl, setItemImageUrl] = useState("");
  const [itemAvailable, setItemAvailable] = useState(true);
  const [itemFeatured, setItemFeatured] = useState(false);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);

  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const getTranslation = (entityType: "category" | "item", entityId: string, locale: "te" | "hi") =>
    translations.find(
      (t) => t.entity_type === entityType && t.entity_id === entityId && t.locale === locale
    )?.name || "";

  const notify = (msg: string) => {
    setErrorMsg("");
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) {
      setErrorMsg("Enter a category name.");
      return;
    }
    if (!editingCatId && categories.length >= plan.limits.categories) {
      setErrorMsg(`Your ${plan.name} plan allows up to ${plan.limits.categories} categories.`);
      return;
    }
    setBusy(true);
    setErrorMsg("");
    const supabase = createClient();

    try {
      let savedCat: MenuCategory;
      if (editingCatId) {
        const { data, error } = await supabase
          .from("menu_categories")
          .update({ name: catName.trim(), description: catDesc.trim() || null })
          .eq("id", editingCatId)
          .eq("restaurant_id", restaurantId)
          .select("*")
          .single();
        if (error) throw error;
        savedCat = data as MenuCategory;
        setCategories((prev) => prev.map((c) => (c.id === savedCat.id ? savedCat : c)));
      } else {
        const { data, error } = await supabase
          .from("menu_categories")
          .insert({
            restaurant_id: restaurantId,
            name: catName.trim(),
            description: catDesc.trim() || null,
            sort_order: categories.length + 1,
          })
          .select("*")
          .single();
        if (error) throw error;
        savedCat = data as MenuCategory;
        setCategories((prev) => [...prev, savedCat]);
        if (!itemCatId) setItemCatId(savedCat.id);
      }

      if (catNameTe.trim()) {
        const { data: tr } = await supabase
          .from("restaurant_translations")
          .upsert(
            {
              restaurant_id: restaurantId,
              locale: "te",
              entity_type: "category",
              entity_id: savedCat.id,
              name: catNameTe.trim(),
            },
            { onConflict: "restaurant_id,locale,entity_type,entity_id" }
          )
          .select("*")
          .single();
        if (tr) {
          setTranslations((prev) => [
            ...prev.filter(
              (t) =>
                !(
                  t.entity_type === "category" &&
                  t.entity_id === savedCat.id &&
                  t.locale === "te"
                )
            ),
            tr as RestaurantTranslation,
          ]);
        }
      }

      setCatName("");
      setCatNameTe("");
      setCatDesc("");
      setEditingCatId(null);
      notify(editingCatId ? "Category updated." : "Category added.");
      router.refresh();
    } catch (err) {
      setErrorMsg(getSafeErrorMessage(err, "Failed to save category."));
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteCategory = async (catId: string) => {
    setBusy(true);
    const supabase = createClient();
    const { error } = await supabase
      .from("menu_categories")
      .delete()
      .eq("id", catId)
      .eq("restaurant_id", restaurantId);
    setBusy(false);
    if (error) {
      setErrorMsg(getSafeErrorMessage(error, "Could not delete category."));
      return;
    }
    setCategories((prev) => prev.filter((c) => c.id !== catId));
    setItems((prev) => prev.filter((i) => i.category_id !== catId));
    notify("Category deleted.");
    router.refresh();
  };

  const handleReorderCategory = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= categories.length) return;
    const next = [...categories];
    const [moved] = next.splice(index, 1);
    if (!moved) return;
    next.splice(target, 0, moved);
    const reindexed = next.map((c, idx) => ({ ...c, sort_order: idx + 1 }));
    setCategories(reindexed);

    const supabase = createClient();
    await Promise.all(
      reindexed.map((c) =>
        supabase
          .from("menu_categories")
          .update({ sort_order: c.sort_order })
          .eq("id", c.id)
          .eq("restaurant_id", restaurantId)
      )
    );
    router.refresh();
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setErrorMsg("");
    try {
      const optimized = await compressImageToWebp(file, { maxDimension: 1200, targetBytes: 200 * 1024 });
      const formData = new FormData();
      formData.append("file", optimized);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setErrorMsg(data.error || "Image upload failed.");
      } else {
        setItemImageUrl(data.url);
      }
    } catch {
      setErrorMsg("Failed to upload food image.");
    } finally {
      setUploading(false);
    }
  };

  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Number(itemPrice);
    if (!itemCatId) {
      setErrorMsg("Create and select a category first.");
      return;
    }
    if (!itemName.trim() || !Number.isFinite(numericPrice) || numericPrice < 0) {
      setErrorMsg("Enter a valid dish name and INR price.");
      return;
    }
    if (!editingItemId && items.length >= plan.limits.items) {
      setErrorMsg(`Your ${plan.name} plan allows up to ${plan.limits.items} menu items.`);
      return;
    }

    setBusy(true);
    setErrorMsg("");
    const supabase = createClient();

    try {
      const payload = {
        category_id: itemCatId,
        name: itemName.trim(),
        description: itemDesc.trim() || null,
        price_inr: numericPrice,
        dietary_type: itemDiet,
        image_url: itemImageUrl || null,
        is_available: itemAvailable,
        is_featured: itemFeatured,
      };

      let savedItem: MenuItem;
      if (editingItemId) {
        const { data, error } = await supabase
          .from("menu_items")
          .update(payload)
          .eq("id", editingItemId)
          .eq("restaurant_id", restaurantId)
          .select("*")
          .single();
        if (error) throw error;
        savedItem = data as MenuItem;
        setItems((prev) => prev.map((i) => (i.id === savedItem.id ? savedItem : i)));
      } else {
        const { data, error } = await supabase
          .from("menu_items")
          .insert({
            ...payload,
            restaurant_id: restaurantId,
            sort_order: items.length + 1,
          })
          .select("*")
          .single();
        if (error) throw error;
        savedItem = data as MenuItem;
        setItems((prev) => [...prev, savedItem]);
      }

      if (itemNameTe.trim()) {
        const { data: tr } = await supabase
          .from("restaurant_translations")
          .upsert(
            {
              restaurant_id: restaurantId,
              locale: "te",
              entity_type: "item",
              entity_id: savedItem.id,
              name: itemNameTe.trim(),
            },
            { onConflict: "restaurant_id,locale,entity_type,entity_id" }
          )
          .select("*")
          .single();
        if (tr) {
          setTranslations((prev) => [
            ...prev.filter(
              (t) =>
                !(t.entity_type === "item" && t.entity_id === savedItem.id && t.locale === "te")
            ),
            tr as RestaurantTranslation,
          ]);
        }
      }

      setItemName("");
      setItemNameTe("");
      setItemDesc("");
      setItemPrice("");
      setItemDiet("veg");
      setItemImageUrl("");
      setItemAvailable(true);
      setItemFeatured(false);
      setEditingItemId(null);
      notify(editingItemId ? "Menu item updated." : "Menu item added.");
      router.refresh();
    } catch (err) {
      setErrorMsg(getSafeErrorMessage(err, "Failed to save menu item."));
    } finally {
      setBusy(false);
    }
  };

  const handleToggleAvailable = async (item: MenuItem) => {
    const nextVal = !item.is_available;
    setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, is_available: nextVal } : i)));
    const supabase = createClient();
    const { error } = await supabase
      .from("menu_items")
      .update({ is_available: nextVal })
      .eq("id", item.id)
      .eq("restaurant_id", restaurantId);
    if (error) {
      setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, is_available: !nextVal } : i)));
      setErrorMsg("Could not update availability.");
    } else {
      router.refresh();
    }
  };

  const handleDeleteItem = async (itemId: string) => {
    setBusy(true);
    const supabase = createClient();
    const { error } = await supabase
      .from("menu_items")
      .delete()
      .eq("id", itemId)
      .eq("restaurant_id", restaurantId);
    setBusy(false);
    if (error) {
      setErrorMsg("Could not delete item.");
      return;
    }
    setItems((prev) => prev.filter((i) => i.id !== itemId));
    notify("Menu item deleted.");
    router.refresh();
  };

  const handleReorderItem = async (item: MenuItem, direction: -1 | 1) => {
    const catItems = items
      .filter((i) => i.category_id === item.category_id)
      .sort((a, b) => a.sort_order - b.sort_order);
    const idx = catItems.findIndex((i) => i.id === item.id);
    const target = idx + direction;
    if (idx < 0 || target < 0 || target >= catItems.length) return;

    const swapped = [...catItems];
    const [moved] = swapped.splice(idx, 1);
    if (!moved) return;
    swapped.splice(target, 0, moved);
    const reindexed = swapped.map((it, i) => ({ ...it, sort_order: i + 1 }));

    setItems((prev) =>
      prev.map((p) => reindexed.find((r) => r.id === p.id) || p)
    );

    const supabase = createClient();
    await Promise.all(
      reindexed.map((it) =>
        supabase
          .from("menu_items")
          .update({ sort_order: it.sort_order })
          .eq("id", it.id)
          .eq("restaurant_id", restaurantId)
      )
    );
    router.refresh();
  };

  return (
    <div className="space-y-6">
      {errorMsg && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
          {errorMsg}
        </div>
      )}
      {successMsg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200">
          {successMsg}
        </div>
      )}

      {/* Categories Section */}
      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSaveCategory}
          className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 lg:col-span-4"
        >
          <h2 className="text-base font-bold">
            {editingCatId ? "Edit Category" : "Add Menu Category"}
          </h2>
          <p className="text-xs text-[var(--muted-foreground)]">
            {categories.length} / {plan.limits.categories} used on {plan.name} plan
          </p>
          <input
            type="text"
            value={catName}
            onChange={(e) => setCatName(e.target.value)}
            placeholder="Category name (e.g. Morning Tiffins)"
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm outline-none focus:border-emerald-700"
          />
          <input
            type="text"
            value={catNameTe}
            onChange={(e) => setCatNameTe(e.target.value)}
            placeholder="Telugu name (optional, e.g. ఉదయం టిఫిన్లు)"
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm outline-none focus:border-emerald-700"
          />
          <input
            type="text"
            value={catDesc}
            onChange={(e) => setCatDesc(e.target.value)}
            placeholder="Short subtitle (optional)"
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm outline-none focus:border-emerald-700"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={busy}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-800 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              <Plus className="h-3.5 w-3.5" />
              {editingCatId ? "Update" : "Add Category"}
            </button>
            {editingCatId && (
              <button
                type="button"
                onClick={() => {
                  setEditingCatId(null);
                  setCatName("");
                  setCatNameTe("");
                  setCatDesc("");
                }}
                className="rounded-xl border border-[var(--border)] px-3 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 lg:col-span-8">
          <h2 className="text-base font-bold">Categories ({categories.length})</h2>
          {categories.length === 0 ? (
            <p className="mt-4 text-sm text-[var(--muted-foreground)]">
              No categories yet. Add your first category (like Tiffins, Biryani, or Tea &amp; Coffee).
            </p>
          ) : (
            <div className="mt-3 divide-y divide-[var(--border)]">
              {categories.map((cat, idx) => {
                const te = getTranslation("category", cat.id, "te");
                const count = items.filter((i) => i.category_id === cat.id).length;
                return (
                  <div key={cat.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="text-sm font-bold">
                        {cat.name}{" "}
                        {te && (
                          <span className="font-normal text-[var(--muted-foreground)]">• {te}</span>
                        )}
                      </p>
                      <p className="text-xs text-[var(--muted-foreground)]">{count} items</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleReorderCategory(idx, -1)}
                        disabled={idx === 0}
                        aria-label="Move category up"
                        className="rounded-lg border border-[var(--border)] p-1.5 hover:bg-[var(--muted)] disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReorderCategory(idx, 1)}
                        disabled={idx === categories.length - 1}
                        aria-label="Move category down"
                        className="rounded-lg border border-[var(--border)] p-1.5 hover:bg-[var(--muted)] disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingCatId(cat.id);
                          setCatName(cat.name);
                          setCatNameTe(te);
                          setCatDesc(cat.description || "");
                        }}
                        aria-label="Edit category"
                        className="rounded-lg border border-[var(--border)] p-1.5 hover:bg-[var(--muted)]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCategory(cat.id)}
                        aria-label="Delete category"
                        className="rounded-lg border border-red-200 p-1.5 text-red-700 hover:bg-red-50 dark:border-red-900 dark:text-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit Menu Item */}
      <form
        onSubmit={handleSaveItem}
        className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold">
            {editingItemId ? "Edit Food Item" : "Add Food Item"}
          </h2>
          <span className="text-xs text-[var(--muted-foreground)]">
            {items.length} / {plan.limits.items} items used on {plan.name} plan
          </span>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <select
            value={itemCatId}
            onChange={(e) => setItemCatId(e.target.value)}
            className="rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2.5 text-sm outline-none focus:border-emerald-700"
          >
            <option value="">Select category</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <input
            type="text"
            value={itemName}
            onChange={(e) => setItemName(e.target.value)}
            placeholder="Dish name (e.g. Masala Dosa)"
            className="rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2.5 text-sm outline-none focus:border-emerald-700"
          />

          <input
            type="text"
            value={itemNameTe}
            onChange={(e) => setItemNameTe(e.target.value)}
            placeholder="Telugu name (optional)"
            className="rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2.5 text-sm outline-none focus:border-emerald-700"
          />

          <input
            type="number"
            min="0"
            step="0.5"
            value={itemPrice}
            onChange={(e) => setItemPrice(e.target.value)}
            placeholder="Price in ₹ (e.g. 70)"
            className="rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2.5 text-sm outline-none focus:border-emerald-700"
          />

          <select
            value={itemDiet}
            onChange={(e) => setItemDiet(e.target.value as DietaryType)}
            className="rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2.5 text-sm outline-none focus:border-emerald-700"
          >
            <option value="veg">Vegetarian</option>
            <option value="non_veg">Non-Vegetarian</option>
            <option value="egg">Contains Egg</option>
          </select>

          <input
            type="text"
            value={itemDesc}
            onChange={(e) => setItemDesc(e.target.value)}
            placeholder="Short description (optional)"
            className="rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2.5 text-sm outline-none focus:border-emerald-700 sm:col-span-2"
          />

          <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2.5 text-xs font-semibold hover:bg-[var(--muted)]">
            {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            {itemImageUrl ? "Change Photo" : "Upload Photo"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageUpload}
              className="hidden"
            />
          </label>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-5 text-xs font-medium">
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={itemAvailable}
                onChange={(e) => setItemAvailable(e.target.checked)}
                className="h-4 w-4 accent-emerald-700"
              />
              Available now
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={itemFeatured}
                onChange={(e) => setItemFeatured(e.target.checked)}
                className="h-4 w-4 accent-emerald-700"
              />
              Mark as Popular
            </label>
            {itemImageUrl && (
              <span className="text-emerald-700 dark:text-emerald-400">Photo attached</span>
            )}
          </div>

          <div className="flex gap-2">
            {editingItemId && (
              <button
                type="button"
                onClick={() => {
                  setEditingItemId(null);
                  setItemName("");
                  setItemNameTe("");
                  setItemDesc("");
                  setItemPrice("");
                  setItemImageUrl("");
                }}
                className="rounded-xl border border-[var(--border)] px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-800 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
              {editingItemId ? "Update Item" : "Add Item"}
            </button>
          </div>
        </div>
      </form>

      {/* Menu Items List */}
      <div className="space-y-4">
        {categories.map((cat) => {
          const catItems = items
            .filter((i) => i.category_id === cat.id)
            .sort((a, b) => a.sort_order - b.sort_order);
          return (
            <div
              key={cat.id}
              className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5"
            >
              <h3 className="text-base font-bold">
                {cat.name}{" "}
                <span className="text-xs font-normal text-[var(--muted-foreground)]">
                  ({catItems.length} items)
                </span>
              </h3>
              {catItems.length === 0 ? (
                <p className="mt-2 text-xs text-[var(--muted-foreground)]">No items in this category yet.</p>
              ) : (
                <div className="mt-3 divide-y divide-[var(--border)]">
                  {catItems.map((item, idx) => {
                    const te = getTranslation("item", item.id, "te");
                    return (
                      <div
                        key={item.id}
                        className="flex flex-wrap items-center justify-between gap-3 py-3"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          {item.image_url && (
                            <img
                              src={item.image_url}
                              alt={item.name}
                              className="h-12 w-12 shrink-0 rounded-lg object-cover"
                            />
                          )}
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <DietaryBadge type={item.dietary_type} />
                              <span
                                className={`text-sm font-bold ${!item.is_available ? "line-through opacity-60" : ""}`}
                              >
                                {item.name}
                              </span>
                              {te && (
                                <span className="text-xs text-[var(--muted-foreground)]">• {te}</span>
                              )}
                            </div>
                            <p className="mt-0.5 text-xs font-bold text-emerald-800 dark:text-emerald-300">
                              {formatINR(Number(item.price_inr))}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleToggleAvailable(item)}
                            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold ${
                              item.is_available
                                ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300"
                                : "border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                            }`}
                          >
                            {item.is_available ? (
                              <>
                                <Eye className="h-3 w-3" /> Live
                              </>
                            ) : (
                              <>
                                <EyeOff className="h-3 w-3" /> Out
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleReorderItem(item, -1)}
                            disabled={idx === 0}
                            aria-label="Move item up"
                            className="rounded-lg border border-[var(--border)] p-1.5 disabled:opacity-30"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleReorderItem(item, 1)}
                            disabled={idx === catItems.length - 1}
                            aria-label="Move item down"
                            className="rounded-lg border border-[var(--border)] p-1.5 disabled:opacity-30"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingItemId(item.id);
                              setItemCatId(item.category_id);
                              setItemName(item.name);
                              setItemNameTe(te);
                              setItemDesc(item.description || "");
                              setItemPrice(String(item.price_inr));
                              setItemDiet(item.dietary_type);
                              setItemImageUrl(item.image_url || "");
                              setItemAvailable(item.is_available);
                              setItemFeatured(item.is_featured);
                              window.scrollTo({ top: 0, behavior: "smooth" });
                            }}
                            aria-label="Edit item"
                            className="rounded-lg border border-[var(--border)] p-1.5"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteItem(item.id)}
                            aria-label="Delete item"
                            className="rounded-lg border border-red-200 p-1.5 text-red-700 hover:bg-red-50 dark:border-red-900 dark:text-red-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
