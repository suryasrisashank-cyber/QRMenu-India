import { expect, test } from "@playwright/test";

test("homepage loads with key sections and CTAs", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Create Your Restaurant Digital Menu/i })).toBeVisible();
  await expect(page.getByRole("link", { name: "Create Free Menu" }).first()).toBeVisible();
  await expect(page.getByRole("link", { name: "View Demo" }).first()).toBeVisible();
});

test("demo menu supports Telugu switching and search", async ({ page }) => {
  await page.goto("/demo");
  await expect(page.getByText("Ghee Karam Dosa")).toBeVisible();
  await page.getByRole("button", { name: "తెలుగు" }).click();
  await expect(page.getByText("నెయ్యి కారం దోసె")).toBeVisible();
});

test("robots.txt and sitemap.xml respond cleanly", async ({ request }) => {
  const robots = await request.get("/robots.txt");
  expect(robots.ok()).toBeTruthy();
  expect(await robots.text()).toContain("Sitemap:");

  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.ok()).toBeTruthy();
  expect(await sitemap.text()).toContain("<urlset");
});

test("health endpoint responds with valid JSON", async ({ request }) => {
  const res = await request.get("/api/health");
  expect(res.ok()).toBeTruthy();
  const data = await res.json();
  expect(data.service).toBe("qrmenu-india");
});
