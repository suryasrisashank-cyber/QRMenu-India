import type { Metadata } from "next";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/utils";
import { OrderStatusClient } from "./OrderStatusClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Order Status",
  robots: { index: false, follow: false },
};

export default async function OrderStatusPage({
  params,
}: {
  params: Promise<{ slug: string; code: string }>;
}) {
  const { slug, code } = await params;
  let initialOrder = null;

  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    const { data } = await supabase.rpc("get_public_order_status", { p_order_code: code });
    if (data) initialOrder = data;
  }

  return <OrderStatusClient slug={slug} orderCode={code} initialOrder={initialOrder} />;
}
