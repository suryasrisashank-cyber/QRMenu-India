import { describe, expect, it } from "vitest";
import {
  loginSchema,
  menuItemSchema,
  registerSchema,
  restaurantSchema,
} from "@/lib/validation";

describe("validation schemas", () => {
  it("validates login credentials", () => {
    expect(loginSchema.safeParse({ email: "owner@test.com", password: "password123" }).success).toBe(true);
    expect(loginSchema.safeParse({ email: "bad-email", password: "123" }).success).toBe(false);
  });

  it("validates registration password match", () => {
    expect(
      registerSchema.safeParse({
        fullName: "Ravi Kumar",
        email: "ravi@example.com",
        password: "strongpassword",
        confirmPassword: "mismatchpassword",
      }).success
    ).toBe(false);
  });

  it("enforces valid slug and Indian PIN code on restaurants", () => {
    expect(
      restaurantSchema.safeParse({
        name: "Bawarchi Demo",
        slug: "bawarchi-demo",
        pin_code: "500001",
        preferred_language: "te",
      }).success
    ).toBe(true);

    expect(
      restaurantSchema.safeParse({
        name: "Bad Slug",
        slug: "Bad Slug!",
        pin_code: "000111",
      }).success
    ).toBe(false);
  });

  it("validates menu item price and dietary type", () => {
    expect(
      menuItemSchema.safeParse({
        category_id: "00000000-0000-0000-0000-000000000101",
        name: "Masala Dosa",
        price_inr: 65,
        dietary_type: "veg",
      }).success
    ).toBe(true);

    expect(
      menuItemSchema.safeParse({
        category_id: "00000000-0000-0000-0000-000000000101",
        name: "Negative Item",
        price_inr: -10,
      }).success
    ).toBe(false);
  });
});
