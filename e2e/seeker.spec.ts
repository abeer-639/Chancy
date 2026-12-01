import { expect, test } from "@playwright/test";
import { loginAs } from "./helpers";

test.describe("seeker journey", () => {
  test("jobs load 4 at a time and infinite scroll loads the rest", async ({ page }) => {
    await loginAs(page, "seeker");
    const cards = page.locator("#jobs article");
    await expect(cards).toHaveCount(4);
    await page.mouse.wheel(0, 4000);
    await expect(cards).toHaveCount(8, { timeout: 10_000 });
    await expect(page.getByText("وصلت إلى نهاية القائمة")).toBeVisible();
  });

  test("search filters the list and shows an empty state", async ({ page }) => {
    await loginAs(page, "seeker");
    await page.getByLabel("ابحث عن وظيفة").fill("zzzz-no-match");
    await expect(page.getByText("لا توجد نتائج")).toBeVisible();
    await page.getByRole("button", { name: "إعادة ضبط الفلاتر" }).first().click();
    await expect(page.locator("#jobs article").first()).toBeVisible();
  });

  test("beginner jobs are locked for an experienced seeker and open for a beginner", async ({ page }) => {
    await loginAs(page, "seeker");
    await page.goto("/startups");
    await expect(page.getByText("للمبتدئين فقط").first()).toBeVisible();
    await page.goto("/jobs/j2");
    await expect(page.getByText("هذه الفرصة للمبتدئين فقط")).toBeVisible();
  });

  test("a beginner sees startup jobs unlocked and can open them", async ({ page }) => {
    await loginAs(page, "beginner");
    await page.goto("/startups");
    await expect(page.getByText("للمبتدئين فقط")).toHaveCount(0);
    await page.locator("#jobs article a").first().click();
    await expect(page).toHaveURL(/\/jobs\//);
    await expect(page.getByRole("link", { name: "قدّم الآن" })).toBeVisible();
  });

  test("the heart toggles instantly and survives a reload", async ({ page }) => {
    await loginAs(page, "seeker");
    const heart = page.locator("#jobs article button[aria-pressed]").first();
    const before = await heart.getAttribute("aria-pressed");
    await heart.click();
    await expect(heart).toHaveAttribute("aria-pressed", before === "true" ? "false" : "true");
    await page.waitForTimeout(1500); // fake network
    await page.reload();
    await expect(page.locator("#jobs article button[aria-pressed]").first()).toHaveAttribute(
      "aria-pressed",
      before === "true" ? "false" : "true",
    );
  });

  test("apply validates, spends a point, and the application can be edited and deleted", async ({ page }) => {
    await loginAs(page, "seeker");
    await page.goto("/jobs/j1/apply");
    await page.getByRole("button", { name: "إرسال الطلب" }).click();
    await expect(page.getByRole("alert").first()).toBeVisible();

    await page.locator("input[type=file]").setInputFiles({ name: "notes.txt", mimeType: "text/plain", buffer: Buffer.from("x") });
    await expect(page.getByText("PDF").first()).toBeVisible();

    for (const box of await page.locator("form textarea").all()) await box.fill("إجابة تجريبية");
    await page.locator("input[type=file]").setInputFiles({ name: "cv.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4") });
    await page.getByRole("button", { name: "إرسال الطلب" }).click();
    await expect(page).toHaveURL(/\/applications/, { timeout: 10_000 });
    await expect(page.locator("article")).toHaveCount(3);

    await page.getByRole("button", { name: "تعديل" }).first().click();
    await page.locator("[role=dialog] textarea").first().fill("إجابة معدّلة");
    await page.getByRole("button", { name: "حفظ التعديلات" }).click();
    await expect(page.locator("[role=dialog]")).toHaveCount(0);

    await page.getByRole("button", { name: "حذف" }).first().click();
    await page.getByRole("button", { name: "نعم، احذف الطلب" }).click();
    await expect(page.locator("article")).toHaveCount(2);
  });

  test("a job already applied to cannot be applied to again", async ({ page }) => {
    await loginAs(page, "seeker");
    await page.goto("/jobs/j5/apply");
    await expect(page.getByText("لقد قدّمت على هذه الوظيفة")).toBeVisible();
  });

  test("profile saves skills and links", async ({ page }) => {
    await loginAs(page, "seeker");
    await page.goto("/profile");
    await page.getByRole("textbox", { name: "المهارات" }).fill("Testing");
    await page.getByRole("textbox", { name: "المهارات" }).press("Enter");
    await page.getByLabel("GitHub").fill("not-a-url");
    await page.getByRole("button", { name: "حفظ التغييرات" }).click();
    await expect(page.getByText("أدخل رابطاً صحيحاً")).toBeVisible();
    await page.getByLabel("GitHub").fill("https://github.com/layla");
    await page.getByRole("button", { name: "حفظ التغييرات" }).click();
    await expect(page.getByText("تم حفظ الملف الشخصي")).toBeVisible();
    await page.reload();
    await expect(page.getByRole("list", { name: "المهارات" }).getByText("Testing")).toBeVisible();
  });
});
