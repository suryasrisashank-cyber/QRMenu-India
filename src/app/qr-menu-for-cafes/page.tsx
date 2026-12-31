import type { Metadata } from "next";
import { SeoLandingTemplate } from "@/components/SeoLandingTemplate";

export const metadata: Metadata = {
  title: "QR Menu for Cafes, Bakeries & Tea Shops",
  description:
    "Showcase coffees, shakes, puffs, cakes, and Irani chai with a clean mobile QR menu designed for Indian cafes and bakeries.",
  alternates: { canonical: "/qr-menu-for-cafes" },
};

export default function QrMenuCafesPage() {
  return (
    <SeoLandingTemplate
      badge="Cafes & Bakeries"
      title="QR Menu for Cafes, Bakeries & Tea Shops"
      subtitle="Give walk-in customers a fast, visual menu right at the counter or standing table."
      benefits={[
        { title: "Highlight Bestsellers", description: "Mark signature cold coffees, Irani chai, puffs, or cakes as Popular." },
        { title: "Add Crisp Food Photos", description: "Upload lightweight JPEG, PNG, or WebP photos directly from your smartphone." },
        { title: "Counter-Ready QR Posters", description: "Print and stick a laminated QR stand near your billing counter to speed up evening rush queues." },
        { title: "Easy Seasonal Updates", description: "Switch festival specials or summer juice prices anytime without reprinting." },
      ]}
      faqs={[
        { q: "Can I use it for a small tea or juice stall?", a: "Yes. The Free plan is designed specifically for small shops and stalls." },
        { q: "Does it support dark mode?", a: "Yes, QRMenu India supports light and dark themes cleanly across devices." },
      ]}
    />
  );
}
