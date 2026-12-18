"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Maximize2, Share2, X } from "lucide-react";

import { HexagonMark } from "@/components/HexagonMark";
import { dimColors } from "@/components/results/dim-colors";
import { Button } from "@/components/ui/button";
import { strings } from "@/lib/strings";
import type { GradeLevel } from "@/lib/test/schema";
import { cn } from "@/lib/utils";
import type { RiasecDimension } from "@/types";

type Props = {
  topDims: RiasecDimension[];
  scores: Partial<Record<RiasecDimension, number>>;
  grade: GradeLevel;
};

// การ์ดสรุปผลสไตล์ Spotify Wrapped + ปุ่มแชร์/คัดลอกลิงก์ + โหมดแคปลง Story 9:16 (Client island, ฟรี 100%)
export function ResultWrappedCard({ topDims, scores, grade }: Props) {
  const [copied, setCopied] = useState(false);
  const [storyMode, setStoryMode] = useState(false);

  const code = topDims.join("");
  const archetypeTitle = topDims
    .slice(0, 2)
    .map((d) => strings.riasec.dimensions[d].name)
    .join(" × ");

  useEffect(() => {
    if (!storyMode) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setStoryMode(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [storyMode]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // fallback เผื่อเบราว์เซอร์บล็อก clipboard
    }
  }

  async function handleShare() {
    const url = window.location.href;
    const text = `${strings.results.shareTextPrefix} ${code} (${archetypeTitle}) ${strings.results.shareTextSuffix}`;
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: `${code} · RIASEC`, text, url });
        return;
      } catch {
        // ผู้ใช้กดยกเลิก share sheet — ไม่ต้องแจ้ง error
        return;
      }
    }
    await handleCopy();
  }

  const cardInner = (
    <div className="relative overflow-hidden rounded-3xl border-2 border-[#2a2a30] bg-[#161618] p-6 text-[#FAF8F4] sm:p-7">
      {/* ลายน้ำหกเหลี่ยมมุมขวาบน */}
      <HexagonMark className="pointer-events-none absolute -top-10 -right-10 w-44 opacity-15" />

      {/* แถวบน: ป้าย Wrapped + ช่วงชั้น */}
      <div className="relative flex items-center justify-between gap-2">
        <span className="bg-spark text-spark-foreground inline-flex items-center rounded-lg px-2.5 py-1 font-mono text-xs font-bold tracking-wider">
          {strings.results.wrappedBadge}
        </span>
        <span className="rounded-lg bg-white/10 px-2.5 py-1 text-xs font-medium text-[#e4e2dc]">
          {strings.results.gradeBadge[grade]}
        </span>
      </div>

      {/* หกเหลี่ยม Reveal + Holland Code 3 ตัวใหญ่ */}
      <div className="relative mt-6 flex flex-col items-center gap-4 text-center">
        <HexagonMark
          showLetters
          animated
          highlight={topDims}
          title={`${strings.results.hollandLabel}: ${code}`}
          className="w-40 sm:w-44"
        />

        <div className="space-y-2.5">
          <p className="font-mono text-xs tracking-wider text-[#b8b6b0] uppercase">
            {strings.results.hollandLabel}
          </p>
          <div className="flex items-center justify-center gap-2">
            {topDims.map((dim, i) => (
              <span
                key={`${dim}-${i}`}
                className={cn(
                  "flex size-13 items-center justify-center rounded-2xl border-2 border-black/25 font-mono text-2xl font-bold text-[#111113] sm:size-14 sm:text-3xl",
                  dimColors[dim].bg,
                )}
              >
                {dim}
              </span>
            ))}
          </div>
          {archetypeTitle && (
            <p className="font-heading text-xl font-bold tracking-tight sm:text-2xl">
              {archetypeTitle}
            </p>
          )}
        </div>
      </div>

      {/* สัดส่วน Top-3 ในการ์ดเพื่อให้แคปแชร์แล้วอ่านรู้เรื่องทันที */}
      <div className="relative mt-6 space-y-2 rounded-2xl border border-white/10 bg-white/5 p-4">
        {topDims.map((dim, i) => {
          const meta = strings.riasec.dimensions[dim];
          const val = scores[dim] ?? 0;
          return (
            <div key={`${dim}-bar-${i}`} className="flex items-center gap-2.5 text-xs">
              <span className="w-28 shrink-0 truncate font-medium text-[#f1efe9]">
                <span className="font-mono font-bold">{dim}</span> {meta.name}
              </span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/15">
                <div
                  className={cn("h-full rounded-full", dimColors[dim].bg)}
                  style={{ width: `${val}%` }}
                />
              </div>
              <span className="w-8 text-right font-mono font-bold text-[#FAF8F4] tabular-nums">
                {val}
              </span>
            </div>
          );
        })}
      </div>

      <div className="relative mt-5 flex items-center justify-between text-[11px] text-[#9b9993]">
        <span className="font-mono font-semibold">RIASEC · Thailand</span>
        <span>riasec-zeta.vercel.app</span>
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      {cardInner}

      {/* แถบปุ่มแชร์ / คัดลอกลิงก์ / โหมดแคปลง Story */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <Button onClick={handleShare} variant="brand" className="w-full">
          <Share2 className="size-4" aria-hidden />
          {strings.results.shareBtn}
        </Button>
        <Button onClick={handleCopy} variant="outline" className="w-full">
          {copied ? (
            <>
              <Check className="size-4" aria-hidden />
              {strings.results.copiedBtn}
            </>
          ) : (
            <>
              <Copy className="size-4" aria-hidden />
              {strings.results.copyBtn}
            </>
          )}
        </Button>
        <Button onClick={() => setStoryMode(true)} variant="secondary" className="w-full">
          <Maximize2 className="size-4" aria-hidden />
          {strings.results.storyModeOpen}
        </Button>
      </div>

      {/* Modal โหมดแคปลง Story 9:16 */}
      {storyMode && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={strings.results.storyModeOpen}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-black/85 p-4 backdrop-blur-xs"
          onClick={() => setStoryMode(false)}
        >
          <div className="w-full max-w-sm space-y-4" onClick={(e) => e.stopPropagation()}>
            {cardInner}
            <p className="text-center text-xs text-white/80">{strings.results.storyHint}</p>
            <Button
              variant="outline"
              className="w-full border-white/25 bg-white/10 text-white hover:bg-white/20"
              onClick={() => setStoryMode(false)}
            >
              <X className="size-4" aria-hidden />
              {strings.results.storyModeClose}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
