"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";

import { HexagonMark } from "@/components/HexagonMark";
import { RemoveHistoryButton } from "@/components/history/RemoveHistoryButton";
import { dimColors } from "@/components/results/dim-colors";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  getHistoryServerSnapshot,
  getHistorySnapshot,
  removeHistory,
  subscribeHistory,
  type HistoryEntry,
} from "@/lib/history";
import { RIASEC_DIMENSIONS } from "@/lib/riasec";
import { strings } from "@/lib/strings";
import { cn } from "@/lib/utils";
import type { RiasecDimension } from "@/types";

function isDimension(c: string): c is RiasecDimension {
  return (RIASEC_DIMENSIONS as readonly string[]).includes(c);
}

// 1 แถวประวัติ — mini-hexagon (desktop) + badge Holland + ช่วงชั้น + วันที่ + ปุ่มลบ
// ส่วนข้อมูลเป็นลิงก์เดียวไปหน้าผล (tap target ใหญ่); ปุ่มลบแยกออกนอกลิงก์ (กัน nested interactive)
function HistoryRow({
  entry,
  index,
  onRemove,
}: {
  entry: HistoryEntry;
  index: number;
  onRemove: () => void;
}) {
  const letters = entry.hollandCode.split("").filter(isDimension);
  const date = new Intl.DateTimeFormat("th-TH", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(entry.createdAt));

  return (
    <li
      className="animate-in fade-in slide-in-from-bottom-1 duration-300"
      style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
    >
      <Card className="has-[a:hover]:shadow-lift transition-[box-shadow,transform] duration-200 has-[a:hover]:-translate-y-0.5">
        <CardContent className="flex items-center gap-3">
          <Link
            href={`/results/${entry.id}`}
            className="group focus-visible:ring-ring/60 flex min-w-0 flex-1 items-center gap-3 rounded-lg outline-none focus-visible:ring-2"
          >
            {letters.length > 0 && (
              <HexagonMark highlight={letters} className="hidden w-10 shrink-0 sm:block" />
            )}
            <div className="flex gap-1">
              {letters.map((d, i) => (
                <span
                  key={`${d}-${i}`}
                  className={cn(
                    "flex size-8 items-center justify-center rounded-lg text-sm font-bold text-black",
                    dimColors[d].bg,
                  )}
                >
                  {d}
                </span>
              ))}
            </div>
            <div className="min-w-0 flex-1">
              <p className="group-hover:text-primary text-sm font-medium">
                {strings.results.gradeBadge[entry.grade]}
              </p>
              <p className="text-muted-foreground text-xs">{date}</p>
            </div>
          </Link>
          <RemoveHistoryButton onRemove={onRemove} />
        </CardContent>
      </Card>
    </li>
  );
}

// ประวัติอ่านจาก localStorage ของเครื่องนี้ (ไม่มีบัญชีผู้ใช้แล้ว)
// useSyncExternalStore คือ API ที่ออกแบบมาสำหรับ external store แบบนี้โดยตรง —
// ได้ทั้งความปลอดภัยตอน hydrate (server snapshot = null) และ sync ข้ามแท็บฟรี
export function HistoryList() {
  const entries = useSyncExternalStore(
    subscribeHistory,
    getHistorySnapshot,
    getHistoryServerSnapshot,
  );

  if (entries === null) {
    return (
      <p className="text-muted-foreground py-12 text-center text-sm" role="status">
        {strings.common.loading}
      </p>
    );
  }

  if (entries.length === 0) {
    return (
      <div className="space-y-5 py-12 text-center">
        <HexagonMark className="mx-auto w-20 opacity-60" />
        <div className="space-y-1.5">
          <h2 className="text-lg font-semibold">{strings.history.emptyTitle}</h2>
          <p className="text-muted-foreground text-sm">{strings.history.emptyDesc}</p>
        </div>
        <Button asChild variant="brand" className="h-11">
          <Link href="/test">{strings.history.emptyCta}</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-muted-foreground bg-muted/50 rounded-lg p-3 text-sm">
        {strings.history.localOnlyNote}
      </p>
      <ul className="space-y-3">
        {entries.map((entry, i) => (
          <HistoryRow
            key={entry.id}
            entry={entry}
            index={i}
            onRemove={() => removeHistory(entry.id)}
          />
        ))}
      </ul>
    </div>
  );
}
