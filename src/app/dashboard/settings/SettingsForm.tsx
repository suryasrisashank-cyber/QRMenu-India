"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Loader2, Upload } from "lucide-react";
import { restaurantSchema } from "@/lib/validation";
import { INDIAN_STATES } from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";
import { slugify } from "@/lib/utils";
import type { Restaurant } from "@/lib/types";
import type { z } from "zod";
import { getSafeErrorMessage } from "@/lib/security";
import { compressImageToWebp } from "@/lib/image-compress";

type FormValues = z.input<typeof restaurantSchema>;

export function SettingsForm({
  ownerId,
  initialRestaurant,
}: {
  ownerId: string;
  initialRestaurant: Restaurant | null;
}) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [uploadingLogo, setUploadingLogo] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormValues, unknown, z.output<typeof restaurantSchema>>({
    resolver: zodResolver(restaurantSchema),
    defaultValues: {
      name: initialRestaurant?.name || "",
      slug: initialRestaurant?.slug || "",
      description: initialRestaurant?.description || "",
      address: initialRestaurant?.address || "",
      city: initialRestaurant?.city || "",
      state: initialRestaurant?.state || "Andhra Pradesh",
      pin_code: initialRestaurant?.pin_code || "",
      phone: initialRestaurant?.phone || "",
      whatsapp_number: initialRestaurant?.whatsapp_number || "",
      whatsapp_inquiry_enabled: initialRestaurant?.whatsapp_inquiry_enabled ?? false,
      cuisine: initialRestaurant?.cuisine || "",
      opening_hours: initialRestaurant?.opening_hours || "",
      is_veg_only: initialRestaurant?.is_veg_only || false,
      has_veg_options: initialRestaurant?.has_veg_options ?? true,
      instagram: initialRestaurant?.social_links?.instagram || "",
      facebook: initialRestaurant?.social_links?.facebook || "",
      google_maps: initialRestaurant?.social_links?.google_maps || "",
      preferred_language: initialRestaurant?.preferred_language || "en",
      theme_key: initialRestaurant?.theme_key || "emerald",
      logo_url: initialRestaurant?.logo_url || "",
      is_published: initialRestaurant?.is_published ?? true,
      analytics_enabled: initialRestaurant?.analytics_enabled ?? true,
    },
  });

  const currentLogo = watch("logo_url");
  const currentName = watch("name");

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    setErrorMsg("");
    try {
      const optimized = await compressImageToWebp(file, { maxDimension: 800, targetBytes: 150 * 1024 });
      const formData = new FormData();
      formData.append("file", optimized);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setErrorMsg(data.error || "Logo upload failed.");
      } else {
        setValue("logo_url", data.url, { shouldDirty: true });
      }
    } catch {
      setErrorMsg("Failed to upload logo.");
    } finally {
      setUploadingLogo(false);
    }
  };

  const onSubmit = async (values: z.output<typeof restaurantSchema>) => {
    setMessage("");
    setErrorMsg("");
    const supabase = createClient();

    const payload = {
      name: values.name,
      slug: values.slug,
      description: values.description || null,
      address: values.address || null,
      city: values.city || null,
      state: values.state || null,
      pin_code: values.pin_code || null,
      phone: values.phone || null,
      whatsapp_number: values.whatsapp_number || null,
      whatsapp_inquiry_enabled: values.whatsapp_inquiry_enabled,
      cuisine: values.cuisine || null,
      opening_hours: values.opening_hours || null,
      is_veg_only: values.is_veg_only,
      has_veg_options: values.has_veg_options,
      social_links: {
        instagram: values.instagram || undefined,
        facebook: values.facebook || undefined,
        google_maps: values.google_maps || undefined,
      },
      preferred_language: values.preferred_language,
      theme_key: values.theme_key,
      logo_url: values.logo_url || null,
      is_published: values.is_published,
      analytics_enabled: values.analytics_enabled,
    };

    try {
      if (initialRestaurant) {
        const { error } = await supabase
          .from("restaurants")
          .update(payload)
          .eq("id", initialRestaurant.id)
          .eq("owner_id", ownerId);
        if (error) throw error;
        setMessage("Restaurant settings saved successfully.");
      } else {
        const { error } = await supabase.from("restaurants").insert({
          ...payload,
          owner_id: ownerId,
        });
        if (error) throw error;
        setMessage("Restaurant profile created! Your QR menu is ready.");
      }
      router.refresh();
    } catch (err) {
      setErrorMsg(getSafeErrorMessage(err, "Could not save restaurant settings."));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
      {message && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {message}
        </div>
      )}
      {errorMsg && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
          {errorMsg}
        </div>
      )}

      {/* Basic Info */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6">
        <h2 className="text-base font-bold">Basic Details</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold">Restaurant name *</label>
            <input
              type="text"
              {...register("name")}
              onBlur={() => {
                if (!initialRestaurant && !watch("slug") && currentName) {
                  setValue("slug", slugify(currentName));
                }
              }}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3.5 py-2.5 text-sm outline-none focus:border-emerald-700"
              placeholder="Sri Lakshmi Tiffins"
            />
            {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold">
              Permanent menu URL slug *
            </label>
            <div className="flex items-center rounded-xl border border-[var(--border)] bg-[var(--background)] px-3">
              <span className="text-xs text-[var(--muted-foreground)]">/menu/</span>
              <input
                type="text"
                {...register("slug")}
                className="w-full bg-transparent py-2.5 pl-1 text-sm outline-none"
                placeholder="sri-lakshmi-tiffins"
              />
            </div>
            {errors.slug && <p className="mt-1 text-xs text-red-600">{errors.slug.message}</p>}
            {initialRestaurant && (
              <p className="mt-1 text-[11px] text-amber-700 dark:text-amber-400">
                Avoid changing your slug after printing table QR posters.
              </p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-semibold">Short description</label>
            <textarea
              rows={2}
              {...register("description")}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3.5 py-2.5 text-sm outline-none focus:border-emerald-700"
              placeholder="Fresh South Indian tiffins, Andhra meals & filter coffee."
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold">Cuisine</label>
            <input
              type="text"
              {...register("cuisine")}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3.5 py-2.5 text-sm outline-none focus:border-emerald-700"
              placeholder="South Indian, Biryani, Chai"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold">Opening hours</label>
            <input
              type="text"
              {...register("opening_hours")}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3.5 py-2.5 text-sm outline-none focus:border-emerald-700"
              placeholder="Daily: 7:00 AM – 10:30 PM"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-semibold">Restaurant logo (max 2 MB)</label>
            <div className="flex flex-wrap items-center gap-4">
              {currentLogo && (
                <img
                  src={currentLogo}
                  alt="Restaurant logo preview"
                  className="h-14 w-14 rounded-xl border border-[var(--border)] object-cover"
                />
              )}
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-2 text-xs font-semibold hover:bg-[var(--muted)]">
                {uploadingLogo ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="h-4 w-4" />
                )}
                {uploadingLogo ? "Uploading..." : "Upload Logo"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleLogoUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Contact & Location */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6">
        <h2 className="text-base font-bold">Contact &amp; Address</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-semibold">Street address</label>
            <input
              type="text"
              {...register("address")}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3.5 py-2.5 text-sm outline-none focus:border-emerald-700"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold">City</label>
            <input
              type="text"
              {...register("city")}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3.5 py-2.5 text-sm outline-none focus:border-emerald-700"
              placeholder="Vijayawada / Hyderabad"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold">State</label>
            <select
              {...register("state")}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3.5 py-2.5 text-sm outline-none focus:border-emerald-700"
            >
              {INDIAN_STATES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold">PIN Code</label>
            <input
              type="text"
              maxLength={6}
              {...register("pin_code")}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3.5 py-2.5 text-sm outline-none focus:border-emerald-700"
              placeholder="520001"
            />
            {errors.pin_code && <p className="mt-1 text-xs text-red-600">{errors.pin_code.message}</p>}
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold">Phone number</label>
            <input
              type="tel"
              {...register("phone")}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3.5 py-2.5 text-sm outline-none focus:border-emerald-700"
              placeholder="+91 98765 43210"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold">WhatsApp number</label>
            <input
              type="tel"
              {...register("whatsapp_number")}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3.5 py-2.5 text-sm outline-none focus:border-emerald-700"
              placeholder="9876543210"
            />
            {errors.whatsapp_number && (
              <p className="mt-1 text-xs text-red-600">{errors.whatsapp_number.message}</p>
            )}
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold">Preferred default language</label>
            <select
              {...register("preferred_language")}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3.5 py-2.5 text-sm outline-none focus:border-emerald-700"
            >
              <option value="en">English</option>
              <option value="te">తెలుగు (Telugu)</option>
              <option value="hi">हिन्दी (Hindi)</option>
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold">Menu theme</label>
            <select
              {...register("theme_key")}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3.5 py-2.5 text-sm outline-none focus:border-emerald-700"
            >
              <option value="emerald">Emerald Green (Default)</option>
              <option value="spice">Warm Spice</option>
              <option value="classic">Classic Slate</option>
              <option value="minimal">Minimal Teal</option>
            </select>
          </div>
        </div>
      </div>

      {/* Preferences & Social */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6">
        <h2 className="text-base font-bold">Options &amp; Social Links</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-semibold">Instagram URL</label>
            <input
              type="url"
              {...register("instagram")}
              placeholder="https://instagram.com/..."
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3.5 py-2 text-sm outline-none focus:border-emerald-700"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold">Facebook URL</label>
            <input
              type="url"
              {...register("facebook")}
              placeholder="https://facebook.com/..."
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3.5 py-2 text-sm outline-none focus:border-emerald-700"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold">Google Maps URL</label>
            <input
              type="url"
              {...register("google_maps")}
              placeholder="https://maps.google.com/..."
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3.5 py-2 text-sm outline-none focus:border-emerald-700"
            />
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-6 text-sm">
          <label className="inline-flex items-center gap-2">
            <input type="checkbox" {...register("is_veg_only")} className="h-4 w-4 accent-emerald-700" />
            Pure vegetarian restaurant
          </label>
          <label className="inline-flex items-center gap-2">
            <input type="checkbox" {...register("is_published")} className="h-4 w-4 accent-emerald-700" />
            Menu is live &amp; public
          </label>
          <label className="inline-flex items-center gap-2">
            <input type="checkbox" {...register("analytics_enabled")} className="h-4 w-4 accent-emerald-700" />
            Enable privacy-conscious scan analytics
          </label>
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              {...register("whatsapp_inquiry_enabled")}
              className="h-4 w-4 accent-emerald-700"
            />
            Enable WhatsApp table inquiry tray (no payments/delivery)
          </label>
        </div>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-6 py-3 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:opacity-60"
      >
        {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
        {initialRestaurant ? "Save Changes" : "Create Restaurant Profile"}
      </button>
    </form>
  );
}
