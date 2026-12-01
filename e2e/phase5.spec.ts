import { expect, test } from "@playwright/test";
import { loginAs } from "./helpers";

test.describe("filters in the URL", () => {
  test("search and field are written to the URL, survive a reload, and follow the back button", async ({ page }) => {
    await loginAs(page, "seeker");
    await page.getByLabel("ابحث عن وظيفة").fill("React");
    await expect(page).toHaveURL(/[?&]q=React/);

    await page.getByLabel("المجال", { exact: true }).click();
    await page.getByRole("option").nth(1).click();
    await expect(page).toHaveURL(/field=/);

    await page.reload();
    await expect(page.getByLabel("ابحث عن وظيفة")).toHaveValue("React");

    await page.goBack();
    await expect(page).not.toHaveURL(/field=/);
    await expect(page).toHaveURL(/q=React/);
  });

  test("a shared link applies its filters on load", async ({ page }) => {
    await loginAs(page, "seeker");
    await page.goto("/jobs?q=%D9%85%D8%B7%D9%88%D8%B1&salaryMin=500");
    await expect(page.getByLabel("ابحث عن وظيفة")).toHaveValue("مطور");
    await expect(page.getByLabel("الحد الأدنى للراتب (USD)")).toHaveValue("500");
  });

  test("unknown parameter values are ignored", async ({ page }) => {
    await loginAs(page, "seeker");
    await page.goto("/jobs?field=nope&salaryMin=abc");
    await expect(page.getByLabel("الحد الأدنى للراتب (USD)")).toHaveValue("");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });
});

test.describe("Chancy tasks, contact and site rating", () => {
  test("a seeker can start and submit a task, and progress is remembered", async ({ page }) => {
    await loginAs(page, "seeker");
    await page.getByRole("link", { name: "مهمات Chancy" }).first().click();
    await expect(page).toHaveURL(/\/tasks/);
    await page.getByRole("button", { name: "ابدأ المهمة" }).first().click();
    await expect(page.getByText("قيد التنفيذ").first()).toBeVisible();
    await page.getByRole("button", { name: "سلّمت المهمة" }).click();
    await expect(page.getByText("تم التسليم")).toBeVisible();
    await page.reload();
    await expect(page.getByText("تم التسليم")).toBeVisible();
  });

  test("a company cannot open the tasks page", async ({ page }) => {
    await loginAs(page, "company");
    await page.goto("/tasks");
    await expect(page).toHaveURL(/\/jobs/);
  });

  test("the contact form validates and confirms", async ({ page }) => {
    await loginAs(page, "seeker");
    await page.goto("/contact");
    await page.getByRole("button", { name: "إرسال الرسالة" }).click();
    await expect(page.getByRole("alert").first()).toBeVisible();
    await page.getByLabel("الموضوع").fill("سؤال عن الحساب");
    await page.getByLabel("رسالتك").fill("أريد معرفة كيف أغير مجالي بعد التسجيل.");
    await page.getByRole("button", { name: "إرسال الرسالة" }).click();
    await expect(page.getByText("وصلتنا رسالتك")).toBeVisible();
  });

  test("a user can rate the site once", async ({ page }) => {
    await loginAs(page, "beginner");
    await page.getByRole("button", { name: "قيّم الموقع" }).click();
    await page.getByRole("button", { name: "إرسال التقييم" }).click();
    await expect(page.getByText("اختر عدد النجوم.")).toBeVisible();
    await page.getByRole("radio", { name: "4 نجوم" }).click();
    await page.getByLabel("تعليقك (اختياري)").fill("تجربة ممتازة");
    await page.getByRole("button", { name: "إرسال التقييم" }).click();
    await expect(page.getByText("شكراً لك، تم تسجيل تقييمك.")).toBeVisible();

    await page.getByRole("button", { name: "قيّم الموقع" }).click();
    await expect(page.getByText("شكراً لتقييمك")).toBeVisible();
  });
});

test.describe("layout controls", () => {
  test("the desktop sidebar can be hidden and shown again", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await loginAs(page, "seeker");
    await page.getByRole("button", { name: "إخفاء القائمة الجانبية" }).click();
    await expect(page.locator("#desktop-sidebar")).toBeHidden();
    await page.reload();
    await expect(page.locator("#desktop-sidebar")).toBeHidden();
    await page.getByRole("button", { name: "إظهار القائمة الجانبية" }).click();
    await expect(page.locator("#desktop-sidebar")).toBeVisible();
  });

  test("the sidebar close and open buttons are in the same place", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await loginAs(page, "seeker");
    const close = page.getByRole("button", { name: "إخفاء القائمة الجانبية" });
    await expect(close).toBeVisible();
    const closeBox = await close.boundingBox();
    await close.click();
    const open = page.getByRole("button", { name: "إظهار القائمة الجانبية" });
    await expect(open).toBeVisible();
    const openBox = await open.boundingBox();
    // The button must not jump to the other side or another height when the sidebar toggles.
    expect(Math.abs(closeBox!.x - openBox!.x)).toBeLessThanOrEqual(2);
    expect(Math.abs(closeBox!.y - openBox!.y)).toBeLessThanOrEqual(2);
  });

  test("on mobile the drawer close button does not cover the notifications bell", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await loginAs(page, "seeker");
    await page.getByRole("button", { name: "فتح القائمة" }).click();
    const close = await page.getByRole("button", { name: "إغلاق القائمة" }).boundingBox();
    const bell = await page
      .getByRole("button", { name: /الإشعارات/ })
      .first()
      .boundingBox();
    expect(close && bell).toBeTruthy();
    const overlap = !(
      close!.x + close!.width <= bell!.x ||
      bell!.x + bell!.width <= close!.x ||
      close!.y + close!.height <= bell!.y ||
      bell!.y + bell!.height <= close!.y
    );
    expect(overlap).toBe(false);
  });

  test("the theme defaults to light and the dark choice is remembered", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).not.toHaveClass(/dark/);
    await page.getByRole("button", { name: "الوضع الداكن" }).first().click();
    await expect(page.locator("html")).toHaveClass(/dark/);
    await page.reload();
    await expect(page.locator("html")).toHaveClass(/dark/);
  });
});
