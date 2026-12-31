export type UserRole = "owner" | "admin";
export type DietaryType = "veg" | "non_veg" | "egg";
export type PlanTier = "free" | "starter" | "pro" | "business";
export type BillingCycle = "monthly" | "annual";
export type SubscriptionStatus = "active" | "expired" | "cancelled" | "pending";
export type PaymentStatus =
  | "created"
  | "pending"
  | "pending_verification"
  | "verified"
  | "failed"
  | "expired"
  | "rejected"
  | "refunded";
export type SupportedLocale = "en" | "te" | "hi";
export type MenuThemeKey = "emerald" | "spice" | "classic" | "minimal";

export interface TableRecord {
  id: string;
  restaurant_id: string;
  table_number: string;
  label: string | null;
  qr_token: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  avatar_url?: string | null;
  role: UserRole;
  is_suspended: boolean;
  created_at: string;
  updated_at: string;
}

export interface SocialLinks {
  instagram?: string;
  facebook?: string;
  google_maps?: string;
}

export interface Restaurant {
  id: string;
  owner_id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  description: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  pin_code: string | null;
  phone: string | null;
  whatsapp_number: string | null;
  whatsapp_inquiry_enabled?: boolean;
  cuisine: string | null;
  opening_hours: string | null;
  is_veg_only: boolean;
  has_veg_options: boolean;
  social_links: SocialLinks;
  preferred_language: SupportedLocale;
  theme_key: MenuThemeKey;
  is_published: boolean;
  is_suspended: boolean;
  is_demo: boolean;
  analytics_enabled: boolean;
  created_at: string;
  updated_at: string;
}

export interface MenuCategory {
  id: string;
  restaurant_id: string;
  name: string;
  description: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface MenuItem {
  id: string;
  restaurant_id: string;
  category_id: string;
  name: string;
  description: string | null;
  price_inr: number;
  dietary_type: DietaryType;
  image_url: string | null;
  is_available: boolean;
  is_featured: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface RestaurantTranslation {
  id: string;
  restaurant_id: string;
  locale: SupportedLocale;
  entity_type: "restaurant" | "category" | "item";
  entity_id: string;
  name: string;
  description: string | null;
}

export interface MenuAnalyticsRow {
  id: string;
  restaurant_id: string;
  category_id: string | null;
  event_date: string;
  event_type: "menu_view" | "category_view";
  view_count: number;
}

export interface Subscription {
  id: string;
  owner_id: string;
  plan: PlanTier;
  status: SubscriptionStatus;
  starts_at: string;
  expires_at: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface PaymentRecord {
  id: string;
  owner_id: string;
  plan: PlanTier;
  amount_inr: number;
  billing_cycle?: BillingCycle;
  payment_method: "manual_upi" | "razorpay";
  reference_id: string | null;
  utr_number?: string | null;
  upi_uri?: string | null;
  expires_at?: string | null;
  submitted_at?: string | null;
  bank_txn_date?: string | null;
  verification_notes?: string | null;
  idempotency_key: string | null;
  status: PaymentStatus;
  verified_by?: string | null;
  verified_at: string | null;
  notes: string | null;
  created_at: string;
}

export interface PaymentAuditLog {
  id: string;
  payment_id: string;
  owner_id: string;
  actor_id: string | null;
  action:
    | "session_created"
    | "utr_submitted"
    | "verified"
    | "rejected"
    | "expired"
    | "manual_recorded";
  previous_status: string | null;
  new_status: string;
  amount_inr: number | null;
  utr_number: string | null;
  reference_id: string | null;
  notes: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}
