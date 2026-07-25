"use client";

import { useEffect } from "react";

import { addHistory, type HistoryEntry } from "@/lib/history";

// บันทึกผลที่เพิ่งเปิดลงประวัติบนเครื่อง — ไม่เรนเดอร์ UI ใด ๆ
// ต้องทำฝั่ง client เพราะ localStorage ไม่มีบน server (และ RSC เขียนไม่ได้)
// รับเป็น prop แยกทีละค่า (ไม่ใช่ object) เพื่อให้ deps ของ effect เทียบด้วยค่าจริง ไม่ใช่ reference
export function SaveToHistory({ id, createdAt, hollandCode, grade }: HistoryEntry) {
  useEffect(() => {
    addHistory({ id, createdAt, hollandCode, grade });
  }, [id, createdAt, hollandCode, grade]);

  return null;
}
