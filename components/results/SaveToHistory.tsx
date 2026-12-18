"use client";

import { useEffect } from "react";

import { addHistory, type HistoryEntry } from "@/lib/history";
import { clearTestDraft } from "@/lib/test/draft";

// บันทึกผลลงประวัติบนเครื่อง + ล้าง draft ที่ทำค้างไว้ (ทำเสร็จแล้วไม่ต้องชวนทำต่ออีก)
export function SaveToHistory({ id, createdAt, hollandCode, grade }: HistoryEntry) {
  useEffect(() => {
    addHistory({ id, createdAt, hollandCode, grade });
    clearTestDraft();
  }, [id, createdAt, hollandCode, grade]);

  return null;
}
