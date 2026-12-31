import Link from "next/link";
import { requireAuthenticatedOwner } from "@/lib/auth-server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Order } from "@/lib/types";
import { OrdersClient } from "./OrdersClient";

export const dynamic = "force-dynamic";

export default async function DashboardOrdersPage() {
  const { restaurant } = await requireAuthenticatedOwner();

  if (!restaurant) {
    return (
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-8 text-center">
        <h1 className="text-xl font-bold">No restaurant profile yet</h1>
        <Link
          href="/dashboard/settings"
          className="mt-4 inline-flex rounded-xl bg-[#F97316] px-5 py-2.5 text-sm font-bold text-white"
        >
          Create Restaurant Profile
        </Link>
      </div>
    );
  }

  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("orders")
    .select(
      "id, order_code, restaurant_id, table_id, table_number, is_takeaway, customer_name, customer_note, status, total_inr, payment_method, idempotency_key, created_at, updated_at, order_items(id, order_id, menu_item_id, item_name, unit_price_inr, quantity, line_total_inr, created_at)"
    )
    .eq("restaurant_id", restaurant.id)
    .order("created_at", { ascending: false })
    .limit(100);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Incoming Orders</h1>
        <p className="mt-1 text-sm text-[var(--muted-foreground)]">
          Accept, prepare, and complete customer QR table orders in real time.
        </p>
      </div>

      <OrdersClient initialOrders={(data || []) as Order[]} />
    </div>
  );
}
