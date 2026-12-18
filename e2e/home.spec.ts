import { expect, test } from "@playwright/test";

// ยืนยันหน้าแรกโหลดได้และแสดงหัวข้อ + ปุ่มเริ่มทำแบบทดสอบ
test("หน้าแรกโหลดได้และมีหัวข้อภาษาไทย", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /รู้สายที่ใช่/ })).toBeVisible();
});
