import { expect, test } from "@playwright/test";

test.describe("public pages", () => {
  test("landing page loads without errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error" && /Content Security Policy/i.test(m.text())) errors.push(m.text());
    });
    await page.goto("/");
    await expect(page).toHaveTitle(/WiseCard/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Open your wallet");
    expect(errors).toEqual([]);
  });

  test("sign-in screen opens from the landing page", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: /sign in/i }).first().click();
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
  });

  test("unknown pages show the 404 screen", async ({ page }) => {
    const res = await page.goto("/does-not-exist");
    expect(res?.status()).toBe(404);
    await expect(page.getByText("Page not found")).toBeVisible();
    await page.getByRole("link", { name: /back to wisecard/i }).click();
    await expect(page).toHaveURL(/\/$/);
  });
});

test.describe("security", () => {
  test("pages send security headers", async ({ request }) => {
    const res = await request.get("/");
    const h = res.headers();
    expect(h["content-security-policy"]).toContain("frame-ancestors 'none'");
    expect(h["x-content-type-options"]).toBe("nosniff");
    expect(h["x-frame-options"]).toBe("DENY");
    expect(h["x-powered-by"]).toBeUndefined();
  });

  for (const route of ["chat", "credit-analyze", "opportunities", "delete-account"]) {
    test(`/api/${route} requires sign-in`, async ({ request }) => {
      const res = await request.post(`/api/${route}`, { data: {} });
      expect(res.status()).toBe(401);
    });
  }
});
