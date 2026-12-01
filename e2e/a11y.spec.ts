import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { loginAs } from "./helpers";

// Fails on serious and critical WCAG A/AA issues. Run against the production build.
const PAGES = {
  seeker: ["/jobs", "/startups", "/applications", "/favorites", "/profile", "/jobs/j1", "/jobs/j1/apply", "/tasks", "/wallet", "/contact"],
  company: ["/company/new-job", "/company/my-jobs", "/applications", "/profile", "/contact"],
} as const;

for (const [role, paths] of Object.entries(PAGES)) {
  for (const path of paths) {
    test(`a11y: ${role} ${path}`, async ({ page }) => {
      await loginAs(page, role as "seeker" | "company");
      await page.goto(path);
      await page.waitForTimeout(1500); // fake network + entrance animation
      const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
      const blocking = violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(blocking.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`)).toEqual([]);
    });
  }
}

test("a11y: login page", async ({ page }) => {
  await page.goto("/login");
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
  expect(violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => v.id)).toEqual([]);
});

test("a11y: landing page", async ({ page }) => {
  await page.goto("/");
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
  expect(violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => v.id)).toEqual([]);
});
