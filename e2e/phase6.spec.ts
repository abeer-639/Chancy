import { expect, test } from "@playwright/test";
import { loginAs } from "./helpers";

test.describe("language", () => {
  test("Arabic is the default and English can be chosen and is remembered", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("lang", "ar");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");

    await page.getByRole("button", { name: "تغيير اللغة" }).first().click();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Start your career");

    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");

    await page.getByRole("button", { name: "Change language" }).first().click();
    await expect(page.locator("html")).toHaveAttribute("lang", "ar");
  });

  test("the app works in English too", async ({ page }) => {
    await page.context().addCookies([{ name: "locale", value: "en", url: "http://localhost:3100" }]);
    await loginEnglish(page);
    await expect(page.getByRole("link", { name: "Wallet", exact: true }).first()).toBeVisible();
  });
});

async function loginEnglish(page: import("@playwright/test").Page) {
  await page.goto("/login");
  await page.getByLabel("Email").fill("seeker@chancy.demo");
  await page.getByLabel("Password", { exact: true }).fill("demo1234");
  await page.getByRole("button", { name: "Log in", exact: true }).last().click();
  await expect(page).toHaveURL("/jobs");
}

test.describe("logo", () => {
  test("the logo has the same colors in the light and the dark theme", async ({ page }) => {
    await page.goto("/");
    const stop = page.locator("header svg stop").first();
    const light = await stop.evaluate((el) => getComputedStyle(el).stopColor);
    await page.getByRole("button", { name: "الوضع الداكن" }).first().click();
    await expect(page.locator("html")).toHaveClass(/dark/);
    const dark = await stop.evaluate((el) => getComputedStyle(el).stopColor);
    expect(dark).toBe(light);
  });
});

test.describe("wallet", () => {
  test("a company cannot open the wallet", async ({ page }) => {
    await loginAs(page, "company");
    await page.goto("/wallet");
    await expect(page).toHaveURL(/\/jobs/);
  });

  test("an empty wallet cannot withdraw", async ({ page }) => {
    await loginAs(page, "seeker");
    await page.getByRole("link", { name: "المحفظة", exact: true }).first().click();
    await expect(page).toHaveURL(/\/wallet/);
    await expect(page.getByRole("button", { name: "سحب الرصيد" })).toBeDisabled();
  });

  test("task rewards fill the wallet, convert to points, and can be withdrawn from 10 USD", async ({ page }) => {
    await loginAs(page, "seeker");

    await page.goto("/tasks");
    const card = page.locator("li", { hasText: "صمّم بوستراً لإعلان وظيفة" });
    await card.getByRole("button", { name: "ابدأ المهمة" }).click();
    await card.getByRole("button", { name: "سلّمت المهمة" }).click();
    await expect(page.getByText("أُضيفت مكافأة $15")).toBeVisible();

    await page.getByRole("link", { name: "المحفظة", exact: true }).first().click();
    const balance = page.getByRole("region", { name: "رصيد المحفظة" });
    await expect(balance).toContainText("$15");

    const convert = page.getByRole("region", { name: "تحويل إلى نقاط تقديم" });
    await page.getByLabel("المبلغ بالدولار").fill("2");
    await expect(convert).toContainText("ستُضاف 20 نقطة");
    await page.getByRole("button", { name: "حوّل إلى نقاط" }).click();
    await expect(page.getByText("تم تحويل $2 إلى 20 نقطة تقديم.")).toBeVisible();
    await expect(balance).toContainText("$13");
    await expect(convert).toContainText("23");

    await page.getByRole("button", { name: "سحب الرصيد" }).click();
    await page.getByRole("combobox", { name: "طريقة السحب" }).click();
    await page.getByRole("option", { name: "شام كاش" }).click();
    await page.getByLabel("المبلغ المراد سحبه (USD)").fill("9");
    await page.getByLabel("رقم الهاتف المرتبط بالحساب").fill("0933123456");
    await page.getByRole("button", { name: "إرسال طلب السحب" }).click();
    await expect(page.getByText("الحد الأدنى للسحب هو $10.")).toBeVisible();

    await page.getByLabel("المبلغ المراد سحبه (USD)").fill("10");
    await page.getByRole("button", { name: "إرسال طلب السحب" }).click();
    await expect(page.getByText("تم تسجيل طلب سحب $10 عبر شام كاش.")).toBeVisible();
    await expect(balance).toContainText("$3");
    await expect(page.getByText("طلب سحب عبر شام كاش")).toBeVisible();
    await expect(page.getByText("قيد المعالجة")).toBeVisible();
  });

  test("a transfer office asks for the recipient's name", async ({ page }) => {
    await loginAs(page, "seeker");
    await page.goto("/tasks");
    const card = page.locator("li", { hasText: "صمّم بوستراً لإعلان وظيفة" });
    await card.getByRole("button", { name: "ابدأ المهمة" }).click();
    await card.getByRole("button", { name: "سلّمت المهمة" }).click();
    await page.getByRole("link", { name: "المحفظة", exact: true }).first().click();
    await page.getByRole("button", { name: "سحب الرصيد" }).click();
    await page.getByRole("combobox", { name: "طريقة السحب" }).click();
    await page.getByRole("option", { name: "مكتب الهرم للحوالات" }).click();
    await expect(page.getByLabel("اسم المستلم الكامل")).toBeVisible();
    await page.getByRole("button", { name: "إرسال طلب السحب" }).click();
    await expect(page.getByRole("alert").first()).toBeVisible();
  });
});

test.describe("notifications panel", () => {
  async function expectPanelOnScreen(page: import("@playwright/test").Page) {
    const panel = page.getByRole("dialog", { name: "الإشعارات" });
    await expect(panel).toBeVisible();
    const box = await panel.boundingBox();
    const viewport = page.viewportSize()!;
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(viewport.width);
    expect(box!.y + box!.height).toBeLessThanOrEqual(viewport.height);
  }

  test("opens fully inside the screen on desktop", async ({ page }) => {
    await loginAs(page, "seeker");
    await page.getByRole("button", { name: /فتح الإشعارات/ }).click();
    await expectPanelOnScreen(page);
  });

  test("opens fully inside the screen on a phone", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await loginAs(page, "seeker");
    await page.getByRole("button", { name: "فتح القائمة" }).click();
    await page.getByRole("button", { name: /فتح الإشعارات/ }).click();
    await expectPanelOnScreen(page);
  });
});
