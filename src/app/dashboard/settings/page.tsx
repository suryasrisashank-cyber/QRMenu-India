import { requireAuthenticatedOwner } from "@/lib/auth-server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { SettingsForm } from "./SettingsForm";
import { DeleteRestaurantSection } from "./DeleteRestaurantSection";

export default async function DashboardSettingsPage() {
  const { userId, restaurant } = await requireAuthenticatedOwner();

  let requiresPassword = false;
  if (restaurant) {
    const supabase = await createServerSupabaseClient();
    const { data } = await supabase.auth.getUser();
    requiresPassword = Boolean(
      data.user?.identities?.some((id) => id.provider === "email")
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Restaurant Settings</h1>
        <p className="mt-1 text-sm text-[var(--muted-foreground)]">
          Keep your restaurant profile, logo, contact numbers, and opening hours up to date.
        </p>
      </div>
      <SettingsForm ownerId={userId} initialRestaurant={restaurant} />

      {restaurant && (
        <DeleteRestaurantSection
          restaurantName={restaurant.name}
          restaurantSlug={restaurant.slug}
          requiresPassword={requiresPassword}
        />
      )}
    </div>
  );
}
