import type { Metadata } from "next";
import { SeoLandingTemplate } from "@/components/SeoLandingTemplate";

export const metadata: Metadata = {
  title: "Features — QR Digital Menu Platform",
  description:
    "Explore QRMenu India features: permanent QR codes, printable PDF table posters, Telugu & English menus, Veg/Non-Veg labels, and privacy-conscious analytics.",
  alternates: { canonical: "/features" },
};

export default function FeaturesPage() {
  return (
    <SeoLandingTemplate
      badge="Platform Features"
      title="Everything You Need for a Fast, Reliable Digital Menu"
      subtitle="Built specifically for Indian small restaurants, tiffin centres, cafes, bakeries, and tea shops."
      benefits={[
        {
          title: "Permanent QR Codes & PDF Posters",
          description:
            "Download high-resolution PNG, SVG, or printable A4 PDF table posters. Your QR URL never changes when you update prices or dishes.",
        },
        {
          title: "English, Telugu & Hindi-Ready",
          description:
            "Provide menu categories and dish names in regional languages so every walk-in customer reads effortlessly.",
        },
        {
          title: "Veg / Non-Veg / Egg Clarity",
          description:
            "Standard Indian dietary badges and a Veg-only filter help families find suitable dishes immediately.",
        },
        {
          title: "Live Availability & INR Formatting",
          description:
            "Toggle sold-out dishes off with one tap and display clean Indian Rupee pricing formatted for mobile screens.",
        },
        {
          title: "WhatsApp & Tap-to-Call",
          description:
            "Let customers reach your restaurant directly for table inquiries or parcel pickup questions.",
        },
        {
          title: "Server-Rendered Google SEO",
          description:
            "Real menu text is rendered on the server so search engines can index your restaurant name, cuisine, and dishes.",
        },
      ]}
      faqs={[
        {
          q: "Can I upload food photos from my phone?",
          a: "Yes. You can upload JPEG, PNG, or WebP photos up to 2 MB each directly from your dashboard.",
        },
        {
          q: "Is customer data tracked in analytics?",
          a: "No. QRMenu India stores only daily aggregate view counts — zero IP addresses, identities, or precise locations.",
        },
      ]}
    />
  );
}
