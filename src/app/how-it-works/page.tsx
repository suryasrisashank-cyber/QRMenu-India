import type { Metadata } from "next";
import { SeoLandingTemplate } from "@/components/SeoLandingTemplate";

export const metadata: Metadata = {
  title: "How It Works — Create a QR Menu in 3 Steps",
  description:
    "Learn how Indian restaurants set up a free digital menu and printable QR code table poster with QRMenu India in under 10 minutes.",
  alternates: { canonical: "/how-it-works" },
};

export default function HowItWorksPage() {
  return (
    <SeoLandingTemplate
      badge="Simple Setup"
      title="How QRMenu India Works"
      subtitle="No technical skills or paid designers required. Set up your restaurant menu right from your phone."
      benefits={[
        {
          title: "1. Register Your Free Account",
          description: "Create an owner login with your email and password. Your account is protected by Supabase Auth and row-level security.",
        },
        {
          title: "2. Fill Your Restaurant Profile",
          description: "Enter your restaurant name, city, opening hours, phone, WhatsApp number, and choose your permanent menu link slug.",
        },
        {
          title: "3. Add Categories & Dishes",
          description: "Create categories like Tiffins, Starters, Biryani, or Chai. Add INR prices, descriptions, Telugu translations, and photos.",
        },
        {
          title: "4. Print & Place Your QR Poster",
          description: "Download your printable A4 PDF poster, laminate it once, and place it on tables or near the billing counter.",
        },
      ]}
      faqs={[
        {
          q: "Do I need a custom domain?",
          a: "No. Every restaurant gets a clean permanent URL on QRMenu India automatically.",
        },
        {
          q: "What if I want someone to type my menu for me?",
          a: "We offer an optional one-time Menu Setup Assistance service at ₹199 where you share photos of your printed menu.",
        },
      ]}
    />
  );
}
