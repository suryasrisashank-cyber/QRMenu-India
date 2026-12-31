import type { BillingCycle, PlanTier } from "./types";

export const MERCHANT_UPI_ID = "qrmenuind@naviaxis";
export const MERCHANT_UPI_NAME = "QRMenu India";
export const PAYMENT_WINDOW_MS = 5 * 60 * 1000; // 5 minutes

export interface PlanDefinition {
  id: PlanTier;
  name: string;
  priceInr: number;
  annualPriceInr: number;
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
    annualPriceInr: 0,
    billingLabel: "Forever free",
    description: "Everything a small eatery needs to replace printed menus at ₹0.",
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
      "Basic QR code (PNG, SVG & PDF poster)",
      "Basic menu management",
      "QRMenu India branding on footer",
    ],
  },
  starter: {
    id: "starter",
    name: "Starter",
    priceInr: 99,
    annualPriceInr: 990,
    billingLabel: "per month",
    badge: "Popular",
    description: "For growing restaurants, tiffin centres, cafes & bakeries.",
    limits: {
      restaurants: 1,
      categories: 20,
      items: 150,
      customBranding: true,
      themes: true,
      advancedAnalytics: false,
    },
    features: [
      "1 restaurant digital menu",
      "Up to 20 categories & 150 menu items",
      "Custom branded QR Code Studio",
      "Food image management (WebP)",
      "Basic restaurant branding",
    ],
  },
  pro: {
    id: "pro",
    name: "Pro",
    priceInr: 299,
    annualPriceInr: 2990,
    billingLabel: "per month",
    description: "Full branding, analytics & multi-language menus for busy dining.",
    limits: {
      restaurants: 1,
      categories: 50,
      items: 500,
      customBranding: true,
      themes: true,
      advancedAnalytics: true,
    },
    features: [
      "Everything in Starter",
      "Up to 50 categories & 500 items",
      "Advanced QR branding & table tents",
      "Menu scan analytics",
      "English, Telugu & Hindi menus",
    ],
  },
  business: {
    id: "business",
    name: "Business",
    priceInr: 599,
    annualPriceInr: 5990,
    billingLabel: "per month",
    description: "Multi-location food brands & restaurants with priority support.",
    limits: {
      restaurants: 5,
      categories: 100,
      items: 1000,
      customBranding: true,
      themes: true,
      advancedAnalytics: true,
    },
    features: [
      "Everything in Pro",
      "Up to 5 restaurant locations",
      "Up to 100 categories & 1,000 items",
      "Advanced analytics & priority support",
      "Additional branding controls",
    ],
  },
};

export function getPlanAmountInr(plan: PlanTier, cycle: BillingCycle): number {
  const def = PLANS[plan];
  return cycle === "annual" ? def.annualPriceInr : def.priceInr;
}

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
