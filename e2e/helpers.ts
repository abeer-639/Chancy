import { expect, type Locator, type Page } from "@playwright/test";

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

export async function settledBox(page: Page, locator: Locator) {
  let previous = await locator.boundingBox();
  for (let i = 0; i < 20; i++) {
    await page.waitForTimeout(150);
    const current = await locator.boundingBox();
    if (previous && current && previous.x === current.x && previous.y === current.y) return current;
    previous = current;
  }
  return previous;
}
