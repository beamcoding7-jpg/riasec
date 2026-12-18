import { z } from "zod";

import { answerMapSchema } from "@/lib/riasec";
import { gradeLevelSchema, type GradeLevel } from "@/lib/test/schema";

// เซฟคำตอบค้างใน localStorage ของเครื่องผู้ใช้ (ฟรี 100%, ไม่แตะ DB, ไม่มี PII)
// ใช้รูปแบบ external store สำหรับ useSyncExternalStore — ปลอดภัยตอน hydrate และไม่พึ่ง setState ใน effect
const DRAFT_KEY = "riasec.draft.v1";
const DRAFT_TTL_MS = 7 * 24 * 60 * 60 * 1000; // เก็บไว้ 7 วัน

const testDraftSchema = z.object({
  grade: gradeLevelSchema,
  answers: answerMapSchema,
  index: z.number().int().min(0),
  updatedAt: z.number().int().positive(),
});

export type TestDraft = z.infer<typeof testDraftSchema>;

function parseDraft(raw: string | null): TestDraft | null {
  if (!raw) return null;
  try {
    const parsed = testDraftSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) return null;
    if (Date.now() - parsed.data.updatedAt > DRAFT_TTL_MS) return null;
    if (Object.keys(parsed.data.answers).length === 0) return null;
    return parsed.data;
  } catch {
    return null;
  }
}

let cache: { raw: string | null; draft: TestDraft | null } = { raw: null, draft: null };
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

export function subscribeTestDraft(onStoreChange: () => void): () => void {
  listeners.add(onStoreChange);
  window.addEventListener("storage", onStoreChange);
  return () => {
    listeners.delete(onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}

export function getTestDraftSnapshot(): TestDraft | null {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(DRAFT_KEY);
  } catch {
    raw = null;
  }
  if (raw !== cache.raw) {
    cache = { raw, draft: parseDraft(raw) };
  }
  return cache.draft;
}

export function getTestDraftServerSnapshot(): null {
  return null;
}

// กรองเฉพาะคำตอบที่ id ยังอยู่ในชุดคำถามปัจจุบัน
export function sanitizeDraftAnswers(
  draft: TestDraft | null,
  validQuestionIds: Set<string>,
): TestDraft | null {
  if (!draft) return null;
  const cleaned: Record<string, number> = {};
  for (const [k, v] of Object.entries(draft.answers)) {
    if (validQuestionIds.has(k)) cleaned[k] = v;
  }
  if (Object.keys(cleaned).length === 0) return null;
  return { ...draft, answers: cleaned };
}

export function saveTestDraft(draft: {
  grade: GradeLevel;
  answers: Record<string, number>;
  index: number;
}): void {
  if (typeof window === "undefined") return;
  try {
    const payload: TestDraft = {
      ...draft,
      updatedAt: Date.now(),
    };
    window.localStorage.setItem(DRAFT_KEY, JSON.stringify(payload));
  } catch {
    // localStorage ถูกปิดหรือเต็ม — ข้ามไปแบบเงียบ ๆ
  }
  emit();
}

export function clearTestDraft(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(DRAFT_KEY);
  } catch {
    // ignore
  }
  emit();
}
