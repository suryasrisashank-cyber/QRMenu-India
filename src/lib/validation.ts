import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, "Enter your full name.").max(80),
    email: z.string().trim().email("Enter a valid email address."),
    password: z.string().min(8, "Password must be at least 8 characters.").max(100),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
});

export const resetPasswordSchema = z
  .object({
    password: z.string().min(8, "Password must be at least 8 characters.").max(100),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const restaurantSchema = z.object({
  name: z.string().trim().min(2, "Restaurant name is required.").max(120),
  slug: z
    .string()
    .trim()
    .min(3, "Slug must be at least 3 characters.")
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use only lowercase letters, numbers, and hyphens."),
  description: z.string().trim().max(600).optional().or(z.literal("")),
  address: z.string().trim().max(300).optional().or(z.literal("")),
  city: z.string().trim().max(80).optional().or(z.literal("")),
  state: z.string().trim().max(80).optional().or(z.literal("")),
  pin_code: z
    .string()
    .trim()
    .regex(/^[1-9][0-9]{5}$/, "Enter a valid 6-digit Indian PIN code.")
    .optional()
    .or(z.literal("")),
  phone: z.string().trim().max(20).optional().or(z.literal("")),
  whatsapp_number: z.string().trim().max(20).optional().or(z.literal("")),
  whatsapp_inquiry_enabled: z.boolean().default(false),
  cuisine: z.string().trim().max(120).optional().or(z.literal("")),
  opening_hours: z.string().trim().max(200).optional().or(z.literal("")),
  is_veg_only: z.boolean().default(false),
  has_veg_options: z.boolean().default(true),
  instagram: z.string().trim().url("Enter a valid URL.").optional().or(z.literal("")),
  facebook: z.string().trim().url("Enter a valid URL.").optional().or(z.literal("")),
  google_maps: z.string().trim().url("Enter a valid URL.").optional().or(z.literal("")),
  preferred_language: z.enum(["en", "te", "hi"]).default("en"),
  theme_key: z.enum(["emerald", "spice", "classic", "minimal"]).default("emerald"),
  logo_url: z.string().trim().url().optional().or(z.literal("")),
  is_published: z.boolean().default(true),
  analytics_enabled: z.boolean().default(true),
}).superRefine((val, ctx) => {
  if (val.whatsapp_inquiry_enabled) {
    const digits = (val.whatsapp_number || "").replace(/\D/g, "");
    if (digits.length < 10) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["whatsapp_number"],
        message: "Enter a valid 10-digit Indian WhatsApp number to enable table inquiry.",
      });
    }
  }
});

export const categorySchema = z.object({
  name: z.string().trim().min(1, "Category name is required.").max(80),
  description: z.string().trim().max(300).optional().or(z.literal("")),
  name_te: z.string().trim().max(100).optional().or(z.literal("")),
  name_hi: z.string().trim().max(100).optional().or(z.literal("")),
  is_active: z.boolean().default(true),
});

export const menuItemSchema = z.object({
  category_id: z.string().uuid("Select a valid category."),
  name: z.string().trim().min(1, "Item name is required.").max(120),
  description: z.string().trim().max(400).optional().or(z.literal("")),
  name_te: z.string().trim().max(120).optional().or(z.literal("")),
  name_hi: z.string().trim().max(120).optional().or(z.literal("")),
  price_inr: z.coerce
    .number({ invalid_type_error: "Enter a valid price in ₹." })
    .min(0, "Price cannot be negative.")
    .max(100000, "Price looks too high."),
  dietary_type: z.enum(["veg", "non_veg", "egg"]).default("veg"),
  image_url: z.string().trim().url().optional().or(z.literal("")),
  is_available: z.boolean().default(true),
  is_featured: z.boolean().default(false),
});

export const analyticsEventSchema = z.object({
  restaurant_id: z.string().uuid(),
  category_id: z.string().uuid().nullable().optional(),
  event_type: z.enum(["menu_view", "category_view"]).default("menu_view"),
});

export const adminUpdatePlanSchema = z.object({
  owner_id: z.string().uuid(),
  plan: z.enum(["free", "starter", "pro"]),
  status: z.enum(["active", "expired", "cancelled", "pending"]).default("active"),
  notes: z.string().trim().max(400).optional().or(z.literal("")),
});

export const adminToggleSuspendSchema = z.object({
  restaurant_id: z.string().uuid(),
  is_suspended: z.boolean(),
});

export const adminRecordPaymentSchema = z.object({
  owner_id: z.string().uuid(),
  plan: z.enum(["free", "starter", "pro"]),
  amount_inr: z.coerce.number().min(0).max(50000),
  reference_id: z.string().trim().min(3, "Enter UTR / reference ID.").max(80),
  starts_at: z.string().trim().min(8),
  expires_at: z.string().trim().min(8),
  notes: z.string().trim().max(400).optional().or(z.literal("")),
});

export const tableSchema = z.object({
  table_number: z
    .string()
    .trim()
    .min(1, "Table number is required.")
    .max(20)
    .regex(/^[a-zA-Z0-9-]+$/, "Use letters, numbers, or hyphens only."),
  label: z.string().trim().max(60).optional().or(z.literal("")),
  is_active: z.boolean().default(true),
});

export const createOrderSchema = z.object({
  restaurant_slug: z.string().trim().min(2).max(80),
  table_number: z.string().trim().max(20).optional().or(z.literal("")),
  is_takeaway: z.boolean().default(false),
  customer_name: z.string().trim().max(80).optional().or(z.literal("")),
  customer_note: z.string().trim().max(300).optional().or(z.literal("")),
  payment_method: z.enum(["pay_at_counter", "upi_counter", "cash"]).default("pay_at_counter"),
  idempotency_key: z.string().trim().min(8).max(80),
  items: z
    .array(
      z.object({
        menu_item_id: z.string().uuid(),
        quantity: z.coerce.number().int().min(1).max(50),
      })
    )
    .min(1, "Add at least one item to your order.")
    .max(50),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum(["pending", "accepted", "preparing", "ready", "completed", "cancelled"]),
});
