"use client";

import { useState, useSyncExternalStore } from "react";
import { Check, Copy } from "lucide-react";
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

function CopyResultLinkButton({ id }: { id: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      const url = `${window.location.origin}/results/${id}`;
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard denial
    }
  }

  return (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label={copied ? strings.common.copied : strings.common.copyLink}
      onClick={handleCopy}
    >
      {copied ? (
        <Check className="text-riasec-s size-4" aria-hidden />
      ) : (
        <Copy className="size-4" aria-hidden />
      )}
    </Button>
  );
}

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
  const archetype = letters
    .slice(0, 2)
    .map((d) => strings.riasec.dimensions[d].name)
    .join(" · ");
  const date = new Intl.DateTimeFormat("th-TH", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(entry.createdAt));

  return (
    <li
      className="animate-in fade-in slide-in-from-bottom-1 duration-200"
      style={{ animationDelay: `${Math.min(index, 6) * 40}ms` }}
    >
      <Card interactive className="py-3.5">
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
                    "flex size-8 items-center justify-center rounded-lg font-mono text-sm font-bold text-[#111113]",
                    dimColors[d].bg,
                  )}
                >
                  {d}
                </span>
              ))}
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-heading group-hover:text-primary truncate text-sm font-bold transition-colors">
                {archetype || entry.hollandCode}
              </p>
              <p className="text-muted-foreground truncate text-xs">
                {strings.results.gradeBadge[entry.grade]} · {date}
              </p>
            </div>
          </Link>
          <div className="flex shrink-0 items-center gap-0.5">
            <CopyResultLinkButton id={entry.id} />
            <RemoveHistoryButton onRemove={onRemove} />
          </div>
        </CardContent>
      </Card>
    </li>
  );
}

// ประวัติผลอ่านจาก localStorage — ใช้ Skeleton แทนข้อความกำลังโหลดเพื่อลด CLS
export function HistoryList() {
  const entries = useSyncExternalStore(
    subscribeHistory,
    getHistorySnapshot,
    getHistoryServerSnapshot,
  );

  if (entries === null) {
    return (
      <div className="space-y-3" role="status" aria-label={strings.common.loading}>
        {[0, 1].map((n) => (
          <div
            key={n}
            className="bg-card border-border flex items-center gap-3 rounded-2xl border-2 p-4"
          >
            <div className="bg-muted h-8 w-24 animate-pulse rounded-lg" />
            <div className="flex-1 space-y-2">
              <div className="bg-muted h-4 w-40 animate-pulse rounded" />
              <div className="bg-muted h-3 w-28 animate-pulse rounded" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (entries.length === 0) {
    return (
      <div className="bg-card border-border space-y-5 rounded-3xl border-2 p-10 text-center">
        <HexagonMark className="mx-auto w-20 opacity-70" />
        <div className="space-y-1.5">
          <h2 className="text-lg font-bold">{strings.history.emptyTitle}</h2>
          <p className="text-muted-foreground mx-auto max-w-sm text-sm">
            {strings.history.emptyDesc}
          </p>
        </div>
        <Button asChild variant="brand">
          <Link href="/test">{strings.history.emptyCta}</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-muted-foreground bg-muted/60 border-border rounded-2xl border p-3.5 text-sm leading-relaxed">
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
