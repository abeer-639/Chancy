import { expect, test } from "@playwright/test";
import { loginAs } from "./helpers";

test.describe("mobile layout", () => {
  for (const path of ["/jobs", "/startups", "/applications", "/favorites", "/profile", "/jobs/j1", "/jobs/j1/apply"]) {
    test(`no horizontal scroll on ${path}`, async ({ page }) => {
      await loginAs(page, "seeker");
      await page.goto(path);
      await page.waitForTimeout(1200);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    });
  }
});
