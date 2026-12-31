import type { Metadata } from "next";
import { SeoLandingTemplate } from "@/components/SeoLandingTemplate";

export const metadata: Metadata = {
  title: "Restaurant Menu Maker Online — Free",
  description:
    "Build a mobile-friendly restaurant menu online with categories, INR prices, Telugu/English switching, and instant QR downloads.",
  alternates: { canonical: "/restaurant-menu-maker" },
};

export default function RestaurantMenuMakerPage() {
  return (
    <SeoLandingTemplate
      badge="Online Menu Maker"
      title="Online Restaurant Menu Maker — Simple & Fast"
      subtitle="No design software needed. Add dishes, update prices in rupees, and publish your live menu link in minutes."
      benefits={[
        { title: "Zero Design Skills Needed", description: "Clean rounded cards, accessible typography, and emerald brand accents look great automatically." },
        { title: "Reorder Categories & Items", description: "Arrange bestsellers and breakfast items at the top anytime from your dashboard." },
        { title: "Share Anywhere", description: "Use the same link on Google Maps, Instagram bio, WhatsApp status, and table QR codes." },
        { title: "Safe & Owner-Protected", description: "Every edit is verified on the server and isolated with PostgreSQL Row Level Security." },
      ]}
      faqs={[
        { q: "Can I add Hindi or Telugu names?", a: "Yes. Telugu and Hindi translation fields are built directly into the category and item forms." },
        { q: "How many items can I add for free?", a: "Up to 5 categories and 25 menu items are included forever on the Free plan." },
      ]}
    />
  );
}
