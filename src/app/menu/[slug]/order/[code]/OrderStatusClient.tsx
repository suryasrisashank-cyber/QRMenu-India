"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Clock, RefreshCw } from "lucide-react";
import { formatINR } from "@/lib/utils";
import type { OrderStatus } from "@/lib/types";

interface PublicOrderData {
  id: string;
  order_code: string;
  restaurant_name: string;
  restaurant_slug: string;
  table_number: string | null;
  is_takeaway: boolean;
  status: OrderStatus;
  total_inr: number;
  payment_method: string;
  created_at: string;
  items: Array<{
    item_name: string;
    quantity: number;
    unit_price_inr: number;
    line_total_inr: number;
  }>;
}

const STEPS: OrderStatus[] = ["pending", "accepted", "preparing", "ready", "completed"];

export function OrderStatusClient({
  slug,
  orderCode,
  initialOrder,
}: {
  slug: string;
  orderCode: string;
  initialOrder: PublicOrderData | null;
}) {
  const [order, setOrder] = useState<PublicOrderData | null>(initialOrder);
  const [loading, setLoading] = useState(!initialOrder);

  const refresh = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/orders/status?code=${encodeURIComponent(orderCode)}`);
      if (res.ok) {
        const json = (await res.json()) as { order?: PublicOrderData };
        if (json.order) setOrder(json.order);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!order || order.status === "completed" || order.status === "cancelled") return;
    const timer = window.setInterval(refresh, 10_000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [order?.status]);

  if (!order) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <Clock className="mx-auto h-10 w-10 text-stone-400" />
        <h1 className="mt-4 text-xl font-extrabold">Order not found</h1>
        <p className="mt-2 text-sm text-[var(--muted-foreground)]">
          We couldn&apos;t find order <strong>{orderCode}</strong>.
        </p>
        <Link
          href={`/menu/${encodeURIComponent(slug)}`}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#F97316] px-5 py-2.5 text-sm font-bold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Menu
        </Link>
      </div>
    );
  }

  const activeIdx = STEPS.indexOf(order.status);

  return (
    <div className="mx-auto max-w-lg px-4 py-8">
      <Link
        href={`/menu/${encodeURIComponent(slug)}`}
        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F97316] hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to {order.restaurant_name}
      </Link>

      <div className="mt-4 rounded-3xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-[var(--muted-foreground)]">Order Confirmed</p>
            <h1 className="mt-0.5 text-2xl font-extrabold">{order.order_code}</h1>
            <p className="mt-1 text-xs text-[var(--muted-foreground)]">
              {order.is_takeaway
                ? "Takeaway"
                : order.table_number
                  ? `Table ${order.table_number}`
                  : "Dine-in"}{" "}
              • Pay at Counter
            </p>
          </div>
          <button
            type="button"
            onClick={refresh}
            disabled={loading}
            aria-label="Refresh status"
            className="rounded-xl border border-[var(--border)] p-2 hover:bg-[var(--muted)]"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>

        {/* Status Timeline */}
        {order.status === "cancelled" ? (
          <div className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm font-bold text-red-800">
            This order was cancelled. Please check with the counter.
          </div>
        ) : (
          <div className="mt-6 space-y-2.5">
            {STEPS.map((step, idx) => {
              const done = idx <= activeIdx;
              return (
                <div key={step} className="flex items-center gap-3">
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                      done ? "bg-[#16A34A] text-white" : "bg-[var(--muted)] text-[var(--muted-foreground)]"
                    }`}
                  >
                    {done ? <CheckCircle2 className="h-4 w-4" /> : idx + 1}
                  </span>
                  <span
                    className={`text-sm font-bold capitalize ${
                      done ? "text-[var(--foreground)]" : "text-[var(--muted-foreground)]"
                    }`}
                  >
                    {step}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {/* Ordered Items */}
        <div className="mt-6 border-t border-[var(--border)] pt-4">
          <h2 className="text-xs font-bold uppercase text-[var(--muted-foreground)]">Items</h2>
          <ul className="mt-2 divide-y divide-[var(--border)] text-sm">
            {order.items.map((item, i) => (
              <li key={i} className="flex items-center justify-between py-2">
                <span>
                  <strong>{item.quantity}×</strong> {item.item_name}
                </span>
                <span className="font-semibold">{formatINR(Number(item.line_total_inr))}</span>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex items-center justify-between border-t border-[var(--border)] pt-3 text-base font-extrabold">
            <span>Total</span>
            <span className="text-[#F97316]">{formatINR(Number(order.total_inr))}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
