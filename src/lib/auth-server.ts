import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/utils";
import type { Profile, Restaurant, Subscription } from "@/lib/types";

export async function requireAuthenticatedOwner(): Promise<{
  userId: string;
  email: string;
  profile: Profile | null;
  restaurant: Restaurant | null;
  subscription: Subscription | null;
}> {
  if (!isSupabaseConfigured()) {
    redirect("/login");
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const [profileRes, restaurantRes, subRes] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    supabase
      .from("restaurants")
      .select("*")
      .eq("owner_id", user.id)
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle(),
    supabase.from("subscriptions").select("*").eq("owner_id", user.id).maybeSingle(),
  ]);

  return {
    userId: user.id,
    email: user.email || "",
    profile: (profileRes.data as Profile) || null,
    restaurant: (restaurantRes.data as Restaurant) || null,
    subscription: (subRes.data as Subscription) || null,
  };
}

export async function requireAdminUser() {
  const ctx = await requireAuthenticatedOwner();
  if (!ctx.profile || ctx.profile.role !== "admin" || ctx.profile.is_suspended) {
    redirect("/dashboard");
  }
  return ctx;
}
