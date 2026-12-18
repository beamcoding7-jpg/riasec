"use client";

import { Check } from "lucide-react";

import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { strings } from "@/lib/strings";
import { cn } from "@/lib/utils";

type Props = {
  // ต้อง unique ต่อคำถาม เพื่อไม่ให้ radio id ชนกันเมื่อสลับข้อ
  name: string;
  value: number | null;
  onSelect: (value: number) => void;
};

// สเกล Likert 5 ระดับ — แก้บั๊กไฮไลต์ไม่ติดด้วยการคุม state ตรงจาก `value === optionValue`
// คง Radix RadioGroup ไว้เพื่อให้ a11y (role="radio") และ keyboard navigation ทำงานสมบูรณ์
export function LikertScale({ name, value, onSelect }: Props) {
  return (
    <RadioGroup
      // ส่ง "" เมื่อยังไม่ตอบเพื่อให้เป็น controlled ตลอด (กัน radix จำค่าเดิมข้ามข้อ)
      value={value != null ? String(value) : ""}
      onValueChange={(v) => onSelect(Number(v))}
      aria-label={strings.test.prompt}
      className="gap-2"
    >
      {strings.test.likertLabels.map((label, i) => {
        const optionValue = i + 1; // index 0–4 → ค่า 1–5
        const id = `${name}-${optionValue}`;
        const isSelected = value === optionValue;

        return (
          <Label
            key={optionValue}
            htmlFor={id}
            data-selected={isSelected || undefined}
            className={cn(
              "flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border-2 px-3.5 py-2.5 text-base transition-[background-color,border-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:translate-y-[1px]",
              isSelected
                ? "border-primary bg-accent text-accent-foreground border-b-4 font-semibold"
                : "border-border bg-card hover:bg-muted/70 hover:border-foreground/25 border-b-4 font-normal",
            )}
          >
            {/* คง RadioGroupItem ไว้ใน DOM (sr-only) เพื่อ role="radio" ครบถ้วน โดยให้ทั้งแถวเป็นปุ่มกด */}
            <RadioGroupItem id={id} value={String(optionValue)} className="sr-only" />

            {/* ป้ายตัวเลข 1–5 (ใช้คู่กับคีย์ลัด 1–5 บน Desktop) */}
            <span
              aria-hidden
              className={cn(
                "flex size-7 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold tabular-nums transition-colors",
                isSelected
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground",
              )}
            >
              {isSelected ? <Check className="size-4" /> : optionValue}
            </span>

            <span className="flex-1">{label}</span>

            {/* จุดบอกระดับความเข้ม (1→5 จาง→ชัด) */}
            <span
              aria-hidden
              className="ml-auto size-2.5 shrink-0 rounded-full"
              style={{
                backgroundColor: "var(--primary)",
                opacity: isSelected ? 1 : 0.18 + i * 0.18,
              }}
            />
          </Label>
        );
      })}
    </RadioGroup>
  );
}
