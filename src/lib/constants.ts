import type { PlanTier } from "./types";

export interface PlanDefinition {
  id: PlanTier;
  name: string;
  priceInr: number;
  billingLabel: string;
  badge?: string;
  description: string;
  limits: {
    restaurants: number;
    categories: number;
    items: number;
    customBranding: boolean;
    themes: boolean;
    advancedAnalytics: boolean;
  };
  features: string[];
}

export const PLANS: Record<PlanTier, PlanDefinition> = {
  free: {
    id: "free",
    name: "Free",
    priceInr: 0,
    billingLabel: "Forever free",
    description: "Everything a small eatery needs to go digital with zero cost.",
    limits: {
      restaurants: 1,
      categories: 5,
      items: 25,
      customBranding: false,
      themes: false,
      advancedAnalytics: false,
    },
    features: [
      "1 restaurant digital menu",
      "Up to 5 categories & 25 menu items",
      "Permanent QR code (PNG, SVG & PDF poster)",
      "English, Telugu & Hindi-ready labels",
      "QRMenu India branding on menu footer",
    ],
  },
  starter: {
    id: "starter",
    name: "Starter",
    priceInr: 99,
    billingLabel: "per month (proposed)",
    badge: "Popular",
    description: "Ideal for growing restaurants, cafes, bakeries & tiffin centres.",
    limits: {
      restaurants: 1,
      categories: 15,
      items: 120,
      customBranding: true,
      themes: true,
      advancedAnalytics: false,
    },
    features: [
      "1 restaurant digital menu",
      "Up to 15 categories & 120 menu items",
      "Remove QRMenu footer branding",
      "Additional menu design themes",
      "Food item photo uploads & basic analytics",
    ],
  },
  pro: {
    id: "pro",
    name: "Pro",
    priceInr: 199,
    billingLabel: "per month (proposed)",
    description: "For busy food businesses needing deeper insights and more scale.",
    limits: {
      restaurants: 3,
      categories: 50,
      items: 500,
      customBranding: true,
      themes: true,
      advancedAnalytics: true,
    },
    features: [
      "Up to 3 restaurant locations",
      "Up to 50 categories & 500 menu items",
      "Advanced category & trend analytics",
      "Full custom branding & all themes",
      "Priority WhatsApp support",
    ],
  },
};

export const SETUP_SERVICE = {
  name: "Menu Setup Assistance",
  priceInr: 199,
  billingLabel: "one-time (optional)",
  description:
    "Send photos of your printed menu on WhatsApp and we will type, format, and upload it for you.",
};

export const INDIAN_STATES = [
  "Andhra Pradesh",
  "Telangana",
  "Karnataka",
  "Tamil Nadu",
  "Kerala",
  "Maharashtra",
  "Delhi",
  "Gujarat",
  "Rajasthan",
  "Uttar Pradesh",
  "West Bengal",
  "Odisha",
  "Madhya Pradesh",
  "Punjab",
  "Haryana",
  "Bihar",
  "Assam",
  "Goa",
  "Other",
] as const;

export const INDUSTRIES = [
  { name: "Family Restaurants", detail: "Full dining menus with veg/non-veg clarity and Telugu/English tabs." },
  { name: "Tiffin Centres", detail: "Fast breakfast menus for idli, dosa, vada, pongal, and daily specials." },
  { name: "Cafes & Coffee Shops", detail: "Clean mobile menus with beverage photos and seasonal add-ons." },
  { name: "Bakeries & Sweet Shops", detail: "Showcase cakes, puffs, pastries, and festival sweet boxes." },
  { name: "Tea & Chai Shops", detail: "Simple QR boards for Irani chai, dum tea, bun maska, and snacks." },
  { name: "Juice Centres", detail: "Highlight fresh juices, thick shakes, lassi, and fruit bowls." },
  { name: "Biriyani & Curry Points", detail: "Update family pack prices and availability in seconds." },
  { name: "Cloud Kitchens", detail: "Share a clean menu link directly on WhatsApp and Google Maps." },
] as const;

export const ALLOWED_IMAGE_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const MAX_IMAGE_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB
