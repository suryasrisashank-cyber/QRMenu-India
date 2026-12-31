import { requireAuthenticatedOwner } from "@/lib/auth-server";
import { SettingsForm } from "./SettingsForm";

export default async function DashboardSettingsPage() {
  const { userId, restaurant } = await requireAuthenticatedOwner();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Restaurant Settings</h1>
        <p className="mt-1 text-sm text-[var(--muted-foreground)]">
          Keep your restaurant profile, logo, contact numbers, and opening hours up to date.
        </p>
      </div>
      <SettingsForm ownerId={userId} initialRestaurant={restaurant} />
    </div>
  );
}
