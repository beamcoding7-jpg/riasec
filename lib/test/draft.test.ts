import { describe, expect, it } from "vitest";

import { sanitizeDraftAnswers, type TestDraft } from "./draft";

describe("sanitizeDraftAnswers", () => {
  const baseDraft: TestDraft = {
    grade: "m4_6",
    answers: { q1: 5, q2: 3, stale: 4 },
    index: 2,
    updatedAt: Date.now(),
  };

  it("กรองเฉพาะคำตอบที่ id อยู่ในชุดคำถามปัจจุบัน", () => {
    const cleaned = sanitizeDraftAnswers(baseDraft, new Set(["q1", "q2", "q3"]));
    expect(cleaned).not.toBeNull();
    expect(cleaned?.answers).toEqual({ q1: 5, q2: 3 });
  });

  it("คืน null เมื่อไม่มีคำตอบที่ตรงกับคำถามปัจจุบันเหลือเลย", () => {
    const cleaned = sanitizeDraftAnswers(baseDraft, new Set(["other"]));
    expect(cleaned).toBeNull();
  });

  it("คืน null เมื่อ input เป็น null", () => {
    expect(sanitizeDraftAnswers(null, new Set(["q1"]))).toBeNull();
  });
});
