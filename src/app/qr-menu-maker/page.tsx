import type { Metadata } from "next";
import { SeoLandingTemplate } from "@/components/SeoLandingTemplate";

export const metadata: Metadata = {
  title: "Free QR Menu Maker for India",
  description:
    "Create a permanent, mobile-friendly QR code menu for free with QRMenu India. Ideal for restaurants, tiffin centres, bakeries, and tea shops.",
  alternates: { canonical: "/qr-menu-maker" },
};

export default function QrMenuMakerPage() {
  return (
    <SeoLandingTemplate
      badge="QR Menu Maker"
      title="Free QR Menu Maker Built for India"
      subtitle="Generate permanent QR codes and printable A4 table posters for your restaurant menu in minutes."
      benefits={[
        { title: "One QR Code Forever", description: "Edit prices, add seasonal dishes, or hide sold-out items without ever reprinting your table QR." },
        { title: "PNG, SVG & Printable PDF", description: "Download crisp formats ready for local print shops, tabletop stands, or wall stickers." },
        { title: "Built for Slow Networks", description: "Server-rendered lightweight pages load fast on budget smartphones and 4G mobile data." },
        { title: "Indian Rupee & Regional Support", description: "Automatic ₹ formatting alongside English, Telugu, and Hindi-ready menu labels." },
      ]}
      faqs={[
        { q: "Does the QR code expire?", a: "No. As long as your restaurant menu is published, your permanent QR code continues to work." },
        { q: "Can I scan it with Google Lens or PhonePe/iPhone camera?", a: "Yes. Standard QR codes open directly in any camera app or QR scanner." },
      ]}
    />
  );
}
