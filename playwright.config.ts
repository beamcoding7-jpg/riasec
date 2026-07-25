import { defineConfig, devices } from "@playwright/test";

// Playwright สำหรับ e2e เฉพาะ flow สำคัญ (ทำเทส → เห็นผล → ประวัติ) — ดู CLAUDE.md §9
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: "list",
  use: {
    baseURL: "http://localhost:3000",
    trace: "on-first-retry",
    // แอปเคารพ prefers-reduced-motion (globals.css) → ปิด entrance animation ตอนเทส
    // ทำให้ flow ตอบ 60 ข้อไม่ต้องรอ animation ทุกข้อ (เร็วขึ้นและเสถียรกว่า)
    contextOptions: { reducedMotion: "reduce" },
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  // รัน dev server อัตโนมัติเวลาเทส (ใช้ตัวที่รันอยู่ถ้ามี ยกเว้นบน CI)
  webServer: {
    command: "pnpm dev",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
