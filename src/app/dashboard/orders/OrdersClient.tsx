"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Clock, Loader2, RefreshCw, X } from "lucide-react";
import type { Order, OrderStatus } from "@/lib/types";
import { formatINR } from "@/lib/utils";

const STATUS_BADGE: Record<OrderStatus, string> = {
  pending: "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300",
  accepted: "bg-blue-100 text-blue-900 dark:bg-blue-950 dark:text-blue-300",
  preparing: "bg-orange-100 text-orange-900 dark:bg-orange-950 dark:text-orange-300",
  ready: "bg-green-100 text-green-900 dark:bg-green-950 dark:text-green-300",
  completed: "bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-200",
  cancelled: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300",
};

const NEXT_ACTIONS: Partial<Record<OrderStatus, Array<{ label: string; next: OrderStatus; style: string }>>> = {
  pending: [
    { label: "Accept", next: "accepted", style: "bg-[#16A34A] text-white hover:bg-green-700" },
    { label: "Reject", next: "cancelled", style: "bg-red-100 text-red-800 hover:bg-red-200" },
  ],
  accepted: [
    { label: "Start Preparing", next: "preparing", style: "bg-[#F97316] text-white hover:bg-orange-600" },
  ],
  preparing: [
    { label: "Mark Ready", next: "ready", style: "bg-[#16A34A] text-white hover:bg-green-700" },
  ],
  ready: [
    { label: "Complete Order", next: "completed", style: "bg-[#242424] text-white hover:bg-neutral-700" },
  ],
};

export function OrdersClient({ initialOrders }: { initialOrders: Order[] }) {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [filter, setFilter] = useState<OrderStatus | "all">("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  const updateStatus = async (orderId: string, nextStatus: OrderStatus) => {
    setBusyId(orderId);
    setErrorMsg("");
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setErrorMsg(data.error || "Could not update order status.");
        return;
      }
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o)));
      router.refresh();
    } catch {
      setErrorMsg("Network error updating order.");
    } finally {
      setBusyId(null);
    }
  };

  const visibleOrders =
    filter === "all" ? orders : orders.filter((o) => o.status === filter);

  const tabs: Array<OrderStatus | "all"> = [
    "all",
    "pending",
    "accepted",
    "preparing",
    "ready",
    "completed",
    "cancelled",
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
          {tabs.map((tab) => {
            const count = tab === "all" ? orders.length : orders.filter((o) => o.status === tab).length;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-bold capitalize transition ${
                  filter === tab
                    ? "border-[#F97316] bg-[#F97316] text-white"
                    : "border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] hover:bg-[var(--muted)]"
                }`}
              >
                {tab} ({count})
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={() => router.refresh()}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 py-1.5 text-xs font-semibold hover:bg-[var(--muted)]"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-800">
          {errorMsg}
        </div>
      )}

      {visibleOrders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--card)] py-12 text-center">
          <Clock className="mx-auto h-8 w-8 text-[var(--muted-foreground)]/50" />
          <p className="mt-2 text-sm font-medium text-[var(--muted-foreground)]">
            No {filter === "all" ? "" : filter} orders yet.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {visibleOrders.map((order) => {
            const actions = NEXT_ACTIONS[order.status] || [];
            return (
              <div
                key={order.id}
                className="flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-xs"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-extrabold">{order.order_code}</p>
                      <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
                        {order.is_takeaway
                          ? "Takeaway"
                          : order.table_number
                            ? `Table ${order.table_number}`
                            : "Dine-in"}{" "}
                        • {new Date(order.created_at).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${STATUS_BADGE[order.status]}`}
                    >
                      {order.status}
                    </span>
                  </div>

                  {order.customer_name && (
                    <p className="mt-2 text-xs font-medium">Customer: {order.customer_name}</p>
                  )}

                  <ul className="mt-3 divide-y divide-[var(--border)]/70 rounded-xl bg-[var(--muted)]/60 px-3 py-1 text-xs">
                    {(order.order_items || []).map((item) => (
                      <li key={item.id} className="flex items-center justify-between py-1.5">
                        <span>
                          <strong>{item.quantity}×</strong> {item.item_name}
                        </span>
                        <span className="font-semibold">{formatINR(Number(item.line_total_inr))}</span>
                      </li>
                    ))}
                  </ul>

                  {order.customer_note && (
                    <p className="mt-2 text-[11px] text-amber-800 dark:text-amber-300">
                      Note: {order.customer_note}
                    </p>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-3">
                  <p className="text-base font-extrabold text-[#242424] dark:text-white">
                    {formatINR(Number(order.total_inr))}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {actions.map((act) => (
                      <button
                        key={act.next}
                        type="button"
                        disabled={busyId === order.id}
                        onClick={() => updateStatus(order.id, act.next)}
                        className={`inline-flex items-center gap-1 rounded-xl px-3.5 py-2 text-xs font-bold transition disabled:opacity-60 ${act.style}`}
                      >
                        {busyId === order.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : act.next === "cancelled" ? (
                          <X className="h-3.5 w-3.5" />
                        ) : (
                          <Check className="h-3.5 w-3.5" />
                        )}
                        {act.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
