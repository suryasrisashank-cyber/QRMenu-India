"use client";

import Link from "next/link";
import { ShieldCheck } from "lucide-react";

export function VerifyPaymentButton({ paymentId }: { paymentId: string }) {
  return (
    <Link
      href={`/admin/payments?focus=${encodeURIComponent(paymentId)}`}
      className="inline-flex items-center gap-1 rounded-lg bg-[#16A34A] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-green-700"
    >
      <ShieldCheck className="h-3 w-3" />
      Review &amp; Verify
    </Link>
  );
}
