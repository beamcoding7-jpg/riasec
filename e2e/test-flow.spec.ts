import { expect, test, type Page } from "@playwright/test";

// flow หลักของเว็บ (CLAUDE.md §9): ทำเทสครบ → เห็นผล+คำแนะนำ → ผลโผล่ในประวัติ
// ทั้ง flow ต้องทำได้โดยไม่มีการล็อกอินเลย (ไม่มีระบบบัญชีผู้ใช้แล้ว)

// ตอบทุกข้อจนถึงหน้าสุดท้าย แล้วคืน URL ของหน้าผล
// sync ด้วยข้อความ "ข้อ X / N" ไม่ใช่การรอเวลา — UI auto-advance หลังตอบ (หน่วง ~220ms)
// ถ้าคลิกก่อนหน้าจะเปลี่ยนข้อ จะกลายเป็นแก้คำตอบข้อเดิมแล้ววนไม่จบ
async function completeTest(page: Page, grade: RegExp): Promise<string> {
  await page.goto("/test");
  await page.getByRole("button", { name: grade }).click();
  await page.getByRole("button", { name: "เริ่มทำแบบทดสอบ" }).click();

  const progress = page.getByText(/^ข้อ \d+ \/ \d+$/);
  const total = Number((await progress.textContent())!.split("/")[1].trim());
  expect(total).toBeGreaterThan(0);

  for (let i = 0; i < total; i++) {
    await expect(progress).toHaveText(`ข้อ ${i + 1} / ${total}`);
    // เวียนค่า Likert เพื่อให้คะแนนแต่ละด้านต่างกัน (จะได้ Holland code ที่ไม่เสมอกันหมด)
    await page
      .getByRole("radio")
      .nth(i % 5)
      .click();
  }

  await page.getByRole("button", { name: "ดูผลลัพธ์" }).click();
  await page.waitForURL(/\/results\/[0-9a-f-]{36}$/);
  return page.url();
}

test.describe("flow ทำแบบทดสอบ", () => {
  // flow นี้ตอบ 60 ข้อจริง — timeout ปกติ 30 วิไม่พอเมื่อรันคู่ขนานบน dev server
  test.slow();

  test("ทำเทสครบ → เห็นผล → ผลถูกบันทึกในประวัติของเครื่อง", async ({ page }) => {
    const resultUrl = await completeTest(page, /^ม\.3/);

    // ผลต้องมีครบ: หัวข้อ + คะแนน 6 ด้าน + คำแนะนำที่ดึงจาก DB (ม.3 → สายการเรียน)
    await expect(page.getByRole("heading", { name: "ผลลัพธ์ของคุณ" })).toBeVisible();
    await expect(page.getByText("คะแนนความสนใจ 6 ด้าน")).toBeVisible();
    await expect(page.getByRole("heading", { name: "สายการเรียนที่แนะนำ" })).toBeVisible();

    // ผลถูกเขียนลงประวัติบนเครื่อง แล้วกดกลับเข้าหน้าผลเดิมได้
    await page.goto("/history");
    const row = page.getByRole("link", { name: /สำหรับ ม\.3/ }).first();
    await expect(row).toBeVisible();
    await row.click();
    await page.waitForURL(resultUrl);
  });

  test("ลิงก์ผลเปิดได้จากเบราว์เซอร์อื่นที่ไม่มีประวัติ (ไม่ผูกกับ session)", async ({
    page,
    browser,
  }) => {
    const resultUrl = await completeTest(page, /^ม\.4/);

    // context ใหม่ = ไม่มี cookie/localStorage ร่วมกัน — ยังต้องเปิดผลได้ (unlisted link)
    const fresh = await browser.newContext();
    const freshPage = await fresh.newPage();
    await freshPage.goto(resultUrl);
    await expect(freshPage.getByRole("heading", { name: "ผลลัพธ์ของคุณ" })).toBeVisible();
    await fresh.close();
  });

  test("ประวัติว่างเปล่าเมื่อยังไม่เคยทำเทสบนเครื่องนี้", async ({ page }) => {
    await page.goto("/history");
    await expect(page.getByRole("heading", { name: "ยังไม่มีผลบันทึกไว้" })).toBeVisible();
  });
});
