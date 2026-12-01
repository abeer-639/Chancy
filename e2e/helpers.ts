import { expect, type Page } from "@playwright/test";

/** Demo accounts (see README). They sign in through the real login form. */
export const ACCOUNTS = {
  seeker: "seeker@chancy.demo",
  beginner: "beginner@chancy.demo",
  company: "company@chancy.demo",
} as const;

const DEMO_PASSWORD = "demo1234";

export async function loginAs(page: Page, account: keyof typeof ACCOUNTS) {
  await page.goto("/login");
  await page.getByLabel("البريد الإلكتروني").fill(ACCOUNTS[account]);
  await page.getByLabel("كلمة المرور", { exact: true }).fill(DEMO_PASSWORD);
  await page.getByRole("button", { name: "دخول", exact: true }).click();
  await expect(page).toHaveURL("/jobs");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
}
