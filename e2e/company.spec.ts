import { expect, test } from "@playwright/test";
import { loginAs } from "./helpers";

test.describe("company journey", () => {
  test("posts a job, edits it, closes it and deletes it", async ({ page }) => {
    await loginAs(page, "company");
    await page.goto("/company/new-job");

    await page.getByRole("button", { name: "نشر الوظيفة" }).click();
    await expect(page.getByRole("alert").first()).toBeVisible();

    await page.getByLabel("المسمى الوظيفي").fill("مصمم واجهات تجريبي");
    await page.getByLabel("المجال").click();
    await page.getByRole("option").nth(1).click();
    await page.getByLabel("الحد الأدنى للراتب (USD)").fill("900");
    await page.getByLabel("الحد الأعلى للراتب (USD)").fill("500");
    await page.getByLabel("وصف الوظيفة").fill("وصف تجريبي للوظيفة");
    await page.getByRole("textbox", { name: "المتطلب 1" }).fill("خبرة في Figma");
    await page.getByRole("button", { name: "نشر الوظيفة" }).click();
    await expect(page.getByText("الحد الأعلى يجب ألا يقل عن الأدنى")).toBeVisible();

    await page.getByLabel("الحد الأعلى للراتب (USD)").fill("1400");
    for (let i = 0; i < 8; i++) {
      const add = page.getByRole("button", { name: "إضافة سؤال" });
      if (await add.isEnabled()) await add.click();
    }
    await expect(page.getByRole("button", { name: "إضافة سؤال" })).toBeDisabled(); // max 6
    for (let i = 0; i < 6; i++) await page.getByRole("button", { name: /^حذف: السؤال/ }).last().click();

    await page.getByRole("button", { name: "نشر الوظيفة" }).click();
    await expect(page).toHaveURL(/\/company\/my-jobs/, { timeout: 10_000 });
    await expect(page.locator("article h3").first()).toHaveText("مصمم واجهات تجريبي");

    await page.getByRole("button", { name: "إغلاق الوظيفة" }).first().click();
    await expect(page.locator("article").first().getByText("مغلقة")).toBeVisible();

    await page.getByRole("button", { name: "تعديل" }).first().click();
    await page.locator("[role=dialog] input").first().fill("مصمم واجهات معدّل");
    await page.getByRole("button", { name: "حفظ التعديلات" }).click();
    await expect(page.locator("article h3").first()).toHaveText("مصمم واجهات معدّل");

    await page.getByRole("button", { name: "حذف" }).first().click();
    await page.getByRole("button", { name: "نعم، احذف الوظيفة" }).click();
    await expect(page.locator("article")).toHaveCount(2);
  });

  test("reviews a received application and shortlists it", async ({ page }) => {
    await loginAs(page, "company");
    await page.goto("/applications");
    await expect(page.locator("article").first()).toBeVisible();
    await page.getByRole("button", { name: "مراجعة" }).first().click();
    await expect(page.locator("[role=dialog] dd").first()).toBeVisible();
    await page.getByRole("button", { name: "قبول مبدئي" }).click();
    await expect(page.getByRole("button", { name: "قبول مبدئي" })).toBeDisabled();
  });

  test("a company without a subscription pays before publishing, with a startup discount", async ({ page }) => {
    await page.goto("/login");
    await page.getByRole("tab", { name: "إنشاء حساب" }).click();
    await page.getByRole("tab", { name: "شركة" }).click();
    await page.getByLabel("اسم الشركة").fill("Startup Co");
    await page.getByLabel("البريد الإلكتروني").fill("startup-co@example.com");
    await page.getByLabel("كلمة المرور", { exact: true }).fill("password123");
    await page.getByLabel("مجال العمل").click();
    await page.getByRole("option").first().click();
    await page.getByRole("button", { name: "التالي" }).click();
    await page.getByRole("button", { name: "تخطي الآن" }).click();
    await expect(page).toHaveURL("/jobs");

    await page.goto("/company/new-job");
    await expect(page.getByText(/يتطلب اشتراكاً/)).toBeVisible();
    await page.getByLabel("المسمى الوظيفي").fill("وظيفة بعد الدفع");
    await page.getByLabel("المجال").click();
    await page.getByRole("option").first().click();
    await page.getByLabel("الحد الأدنى للراتب (USD)").fill("500");
    await page.getByLabel("الحد الأعلى للراتب (USD)").fill("900");
    await page.getByLabel("وصف الوظيفة").fill("وصف");
    await page.getByRole("textbox", { name: "المتطلب 1" }).fill("متطلب");
    await page.getByRole("button", { name: "متابعة للدفع والنشر" }).click();

    const dialog = page.getByRole("dialog");
    await expect(dialog.getByText("$29").first()).toBeVisible();
    await dialog.getByLabel("كود خصم الشركات الناشئة").fill("STARTUP20");
    await dialog.getByRole("button", { name: "تطبيق" }).click();
    await expect(dialog.getByText("تم تطبيق خصم 20%")).toBeVisible();
    await expect(dialog.getByText("$23.2")).toBeVisible();
    await dialog.getByRole("button", { name: "تم الدفع، انشر الوظيفة" }).click();
    await expect(page).toHaveURL(/\/company\/my-jobs/, { timeout: 10_000 });
    await expect(page.locator("article h3").first()).toHaveText("وظيفة بعد الدفع");
  });
});
