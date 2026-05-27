import { test, expect } from "@playwright/test";

test("trang chủ load và hiển thị tiêu đề", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/VinFast Nam Thắng/i);
});

test("API health trả ok", async ({ request }) => {
  const res = await request.get("/api/health");
  expect(res.ok()).toBeTruthy();
  const body = await res.json();
  expect(body.ok).toBe(true);
});

test("trang admin chưa login redirect về login", async ({ page }) => {
  const res = await page.goto("/admin");
  expect(res?.status()).toBeLessThan(500);
  await expect(page).toHaveURL(/\/admin\/login/);
});
