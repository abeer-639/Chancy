import { expect, test } from "@playwright/test";
import { loginAs } from "./helpers";

test.describe("auth and route protection", () => {
  test("a visitor sees the landing page and can reach login and signup", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("ابدأ مسيرتك");
    await page.getByRole("link", { name: "أنشئ حسابك مجاناً" }).first().click();
    await expect(page).toHaveURL(/\/login\?mode=signup/);
    await expect(page.getByRole("tab", { name: "إنشاء حساب" })).toHaveAttribute("aria-selected", "true");
  });

  test("the login page has no demo-account shortcuts", async ({ page }) => {
    await page.goto("/login");
    await expect(page.getByText("دخول سريع")).toHaveCount(0);
  });

  test("the landing page stays the main page for a logged in user, with a button into the app", async ({ page }) => {
    await loginAs(page, "seeker");
    await page.goto("/");
    await expect(page).toHaveURL("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("ابدأ مسيرتك");
    await page.getByRole("link", { name: "ادخل إلى الوظائف" }).first().click();
    await expect(page).toHaveURL("/jobs");
  });

  test("a visitor is sent to /login", async ({ page }) => {
    await page.goto("/applications");
    await expect(page).toHaveURL(/\/login/);
  });

  test("login form validates and rejects a wrong password", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("البريد الإلكتروني").fill("seeker@chancy.demo");
    await page.getByLabel("كلمة المرور", { exact: true }).fill("wrong-password");
    await page.getByRole("button", { name: "دخول", exact: true }).click();
    await expect(page.getByRole("alert")).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
  });

  test("a seeker can log in and stays logged in after reload", async ({ page }) => {
    await loginAs(page, "seeker");
    await page.reload();
    await expect(page).toHaveURL("/jobs");
    await expect(page.getByText("ليلى").first()).toBeVisible();
  });

  test("a seeker cannot open company pages", async ({ page }) => {
    await loginAs(page, "seeker");
    await page.goto("/company/new-job");
    await expect(page).not.toHaveURL(/\/company\/new-job/);
  });

  test("a logged in user is kept away from /login", async ({ page }) => {
    await loginAs(page, "seeker");
    await page.goto("/login");
    await expect(page).toHaveURL("/jobs");
  });
});
