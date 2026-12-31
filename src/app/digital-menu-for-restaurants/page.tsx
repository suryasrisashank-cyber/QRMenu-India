import type { Metadata } from "next";
import { SeoLandingTemplate } from "@/components/SeoLandingTemplate";

export const metadata: Metadata = {
  title: "Digital Menu for Indian Restaurants",
  description:
    "Replace costly printed menu cards with an instant digital menu for restaurants in Andhra Pradesh, Telangana, and across India.",
  alternates: { canonical: "/digital-menu-for-restaurants" },
};

export default function DigitalMenuRestaurantsPage() {
  return (
    <SeoLandingTemplate
      badge="For Restaurants"
      title="Digital Menu for Indian Restaurants"
      subtitle="Modernize your dining experience, cut printing expenses, and keep daily specials accurate with zero commission."
      benefits={[
        { title: "Organize Large Menus Cleanly", description: "Separate Tiffins, Starters, Curries, Biryani, Breads, and Beverages with quick pill navigation." },
        { title: "Clear Veg, Non-Veg & Egg Badges", description: "Standard dietary markers and Veg-only filtering reduce table confusion." },
        { title: "Instant Sold-Out Toggle", description: "Mark finished dishes unavailable in one tap so guests never order unavailable items." },
        { title: "Google-Friendly Menu Pages", description: "Search engines can read your genuine restaurant menu text and details directly." },
      ]}
      faqs={[
        { q: "Is this a food delivery app?", a: "No. QRMenu India is strictly a clean digital menu and QR platform with zero commission." },
        { q: "Can my customers contact us on WhatsApp?", a: "Yes. Add your WhatsApp number in settings to display a direct chat button on your menu." },
      ]}
    />
  );
}
