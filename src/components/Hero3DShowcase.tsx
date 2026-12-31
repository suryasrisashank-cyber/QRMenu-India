"use client";

import { useState } from "react";
import { QrCode, Sparkles, UtensilsCrossed } from "lucide-react";
import { DietaryBadge } from "./DietaryBadge";

/**
 * Interactive 3D perspective showcase using pure GPU-accelerated CSS transforms
 * (zero heavy WebGL/Three.js bundle overhead — fast on budget Android 4G phones).
 */
export function Hero3DShowcase() {
  const [tilt, setTilt] = useState({ rotateX: 8, rotateY: -12 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rotateX: Number((-y * 14).toFixed(2)),
      rotateY: Number((x * 16).toFixed(2)),
    });
  };

  const resetTilt = () => setTilt({ rotateX: 8, rotateY: -12 });

  return (
    <div
      className="perspective-stage relative mx-auto flex min-h-[470px] w-full max-w-[460px] items-center justify-center py-6 select-none"
      onMouseMove={handleMouseMove}
      onMouseLeave={resetTilt}
    >
      {/* Ambient warm glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-6 rounded-full bg-gradient-to-tr from-[#F97316]/25 via-amber-400/15 to-transparent blur-3xl"
      />

      {/* Tilted 3D Phone Frame */}
      <div
        className="preserve-3d relative w-[268px] rounded-[2.6rem] border-[6px] border-[#242424] bg-[#FFF9F2] p-2 shadow-[0_40px_80px_-20px_rgba(36,36,36,0.45)] transition-transform duration-300 ease-out sm:w-[288px]"
        style={{
          transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
        }}
      >
        {/* Dynamic notch */}
        <div className="mx-auto mb-2 h-5 w-24 rounded-full bg-[#242424]" />

        {/* Screen */}
        <div className="overflow-hidden rounded-[2rem] bg-white shadow-inner">
          {/* App Header */}
          <div className="bg-gradient-to-br from-[#242424] via-[#2f231a] to-[#c2410c] px-4 pt-4 pb-5 text-white">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-semibold">
                <span className="h-1.5 w-1.5 rounded-full bg-[#16A34A]" />
                Live Menu
              </span>
              <span className="rounded-full bg-black/30 px-2 py-0.5 text-[9px] font-bold">
                EN | తెలుగు | हिंदी
              </span>
            </div>
            <div className="mt-3 flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
                <UtensilsCrossed className="h-5 w-5 text-orange-200" />
              </div>
              <div>
                <p className="text-sm font-extrabold leading-tight">Sri Lakshmi Tiffins</p>
                <p className="text-[10px] text-orange-100/90">South Indian • Coffee • Meals</p>
              </div>
            </div>
          </div>

          {/* Menu Preview Cards */}
          <div className="space-y-2.5 bg-[#FFF9F2] p-3">
            <div className="flex gap-1.5 text-[10px] font-bold">
              <span className="rounded-full bg-[#F97316] px-2.5 py-1 text-white">All</span>
              <span className="rounded-full bg-white px-2.5 py-1 text-stone-600">Tiffins</span>
              <span className="rounded-full bg-white px-2.5 py-1 text-stone-600">Biryani</span>
            </div>

            <div className="flex items-center justify-between gap-2 rounded-2xl border border-stone-200/80 bg-white p-2.5 shadow-xs">
              <div>
                <div className="flex items-center gap-1">
                  <DietaryBadge type="veg" />
                  <span className="rounded bg-amber-50 px-1 py-0.5 text-[9px] font-bold text-amber-800">
                    Chef Special
                  </span>
                </div>
                <p className="mt-1 text-xs font-extrabold text-[#242424]">Ghee Karam Dosa</p>
                <p className="text-xs font-extrabold text-[#F97316]">₹95</p>
              </div>
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-100 to-orange-200 text-orange-800">
                <Sparkles className="h-5 w-5" />
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 rounded-2xl border border-stone-200/80 bg-white p-2.5 shadow-xs">
              <div>
                <DietaryBadge type="non_veg" />
                <p className="mt-1 text-xs font-extrabold text-[#242424]">Hyderabadi Biryani</p>
                <p className="text-xs font-extrabold text-[#F97316]">₹240</p>
              </div>
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-orange-100 to-red-200 text-red-900">
                <UtensilsCrossed className="h-5 w-5" />
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 rounded-2xl border border-stone-200/80 bg-white p-2.5 shadow-xs">
              <div>
                <DietaryBadge type="veg" />
                <p className="mt-1 text-xs font-extrabold text-[#242424]">Filter Coffee</p>
                <p className="text-xs font-extrabold text-[#F97316]">₹35</p>
              </div>
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-stone-200 to-amber-100 text-amber-950">
                <Sparkles className="h-5 w-5" />
              </div>
            </div>

            <p className="pt-1 text-center text-[9px] font-medium text-stone-400">
              View-only digital menu • No app download
            </p>
          </div>
        </div>
      </div>

      {/* Floating 3D Card 1: Animated QR Scanner */}
      <div
        className="animate-float-slow absolute -top-2 -left-2 z-20 hidden w-36 overflow-hidden rounded-2xl border border-white/60 bg-white/95 p-3 shadow-[0_24px_50px_-15px_rgba(36,36,36,0.3)] backdrop-blur sm:block"
        style={{ transform: "translateZ(60px)" }}
      >
        <div className="relative flex h-24 items-center justify-center overflow-hidden rounded-xl bg-[#FFF7ED]">
          <QrCode className="h-16 w-16 text-[#242424]" />
          <div className="animate-qr-laser absolute right-2 left-2 h-0.5 rounded-full bg-[#F97316] shadow-[0_0_12px_2px_rgba(249,115,22,0.75)]" />
        </div>
        <p className="mt-2 text-center text-[10px] font-extrabold text-[#242424]">
          Scan. Explore.
        </p>
      </div>

      {/* Floating 3D Card 2: Instant Price Update Badge */}
      <div
        className="animate-float-reverse absolute -right-2 bottom-10 z-20 hidden rounded-2xl border border-white/60 bg-[#242424] px-3.5 py-2.5 text-white shadow-[0_24px_50px_-15px_rgba(36,36,36,0.45)] sm:block"
        style={{ transform: "translateZ(50px)" }}
      >
        <p className="text-[10px] font-medium text-orange-300">No Reprinting Needed</p>
        <p className="text-xs font-extrabold">Update prices in 1 tap</p>
      </div>
    </div>
  );
}
