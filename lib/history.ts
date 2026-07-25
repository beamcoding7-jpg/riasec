import { z } from "zod";

import { gradeLevelSchema, sessionIdSchema } from "@/lib/test/schema";

// ประวัติผลเก็บบนเครื่องผู้ใช้ (localStorage) — ไม่มีบัญชีผู้ใช้แล้ว จึงไม่มีอะไรผูกผลกับตัวคน
// เก็บ "สรุป" พอแสดงรายการได้เลย ไม่ต้องยิง DB ซ้ำตอนเปิดหน้า /history
const STORAGE_KEY = "riasec.history";
const MAX_ENTRIES = 50;

const historyEntrySchema = z.object({
  id: sessionIdSchema,
  createdAt: z.iso.datetime({ offset: true }),
  hollandCode: z.string().max(6),
  grade: gradeLevelSchema,
});

export type HistoryEntry = z.infer<typeof historyEntrySchema>;

// localStorage ผู้ใช้แก้มือได้ → parse ผ่าน schema เสมอ แล้วทิ้ง entry ที่เสีย (ไม่ throw)
function parse(raw: string | null): HistoryEntry[] {
  if (!raw) return [];

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed.flatMap((item) => {
      const result = historyEntrySchema.safeParse(item);
      return result.success ? [result.data] : [];
    });
  } catch {
    return [];
  }
}

// ── external store สำหรับ useSyncExternalStore ──
// getSnapshot ต้องคืน reference เดิมเมื่อข้อมูลไม่เปลี่ยน ไม่งั้น React จะ re-render ไม่รู้จบ
// → cache ผลลัพธ์ไว้เทียบกับ raw string ที่อ่านได้
let cache: { raw: string | null; entries: HistoryEntry[] } = { raw: null, entries: [] };
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

export function subscribeHistory(onStoreChange: () => void): () => void {
  listeners.add(onStoreChange);
  // "storage" ยิงเมื่อแท็บอื่นแก้ localStorage — ลบผลในอีกแท็บแล้วหน้านี้อัปเดตตาม
  window.addEventListener("storage", onStoreChange);

  return () => {
    listeners.delete(onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}

export function getHistorySnapshot(): HistoryEntry[] {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    // localStorage ถูกปิด (โหมดส่วนตัวบางเบราว์เซอร์) — ถือว่าไม่มีประวัติ
    raw = null;
  }

  if (raw !== cache.raw) cache = { raw, entries: parse(raw) };
  return cache.entries;
}

// null = ยังไม่รู้ค่า (ฝั่ง server ไม่มี localStorage) — ให้ UI แสดงสถานะกำลังโหลด
// แยกจาก [] ที่แปลว่า "อ่านแล้วและไม่มีประวัติจริง ๆ" เพื่อไม่ให้ empty state แว่บตอน hydrate
export function getHistoryServerSnapshot(): null {
  return null;
}

function write(entries: HistoryEntry[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // เต็มโควตา/เขียนไม่ได้ — ข้ามไป ประวัติไม่ใช่ข้อมูลที่ขาดไม่ได้
  }
  emit();
}

// เพิ่มผลล่าสุดไว้บนสุด; เปิดหน้าผลซ้ำจะไม่เกิดรายการซ้ำ (dedupe ด้วย id)
export function addHistory(entry: HistoryEntry): void {
  if (typeof window === "undefined") return;
  if (!historyEntrySchema.safeParse(entry).success) return;

  const rest = getHistorySnapshot().filter((e) => e.id !== entry.id);
  write([entry, ...rest].slice(0, MAX_ENTRIES));
}

export function removeHistory(id: string): void {
  if (typeof window === "undefined") return;
  write(getHistorySnapshot().filter((e) => e.id !== id));
}
