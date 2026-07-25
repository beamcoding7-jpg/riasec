"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { strings } from "@/lib/strings";

// ปุ่มลบผลออกจากประวัติบนเครื่อง — กดครั้งแรกเผยยืนยัน inline (ไม่ใช้ window.confirm), กดยืนยันจึงลบ
// ลบเฉพาะรายการใน localStorage; ผลใน DB ยังอยู่และเปิดได้ถ้ายังมีลิงก์ (จะหมดอายุเองใน 365 วัน)
export function RemoveHistoryButton({ onRemove }: { onRemove: () => void }) {
  const [confirming, setConfirming] = useState(false);

  if (confirming) {
    return (
      <div className="flex items-center gap-1">
        <Button variant="destructive" size="sm" className="h-11" onClick={onRemove}>
          {strings.history.delete}
        </Button>
        <Button variant="ghost" size="sm" className="h-11" onClick={() => setConfirming(false)}>
          {strings.common.cancel}
        </Button>
      </div>
    );
  }

  return (
    <Button
      variant="ghost"
      size="icon-sm"
      className="size-11"
      aria-label={strings.history.delete}
      onClick={() => setConfirming(true)}
    >
      <Trash2 className="size-4" />
    </Button>
  );
}
