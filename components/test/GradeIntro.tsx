"use client";

import { ArrowRight, Check, RotateCcw } from "lucide-react";

import { HexagonMark } from "@/components/HexagonMark";
import { Button } from "@/components/ui/button";
import { strings } from "@/lib/strings";
import type { GradeLevel } from "@/lib/test/schema";
import { cn } from "@/lib/utils";

type DraftSummary = {
  grade: GradeLevel;
  answeredCount: number;
  nextQuestionNumber: number;
  total: number;
};

type Props = {
  value: GradeLevel | null;
  onChange: (grade: GradeLevel) => void;
  onStart: () => void;
  draft?: DraftSummary | null;
  onResumeDraft?: () => void;
  onDiscardDraft?: () => void;
};

const options: { value: GradeLevel; label: string; desc: string }[] = [
  { value: "m3", label: strings.test.gradeM3Label, desc: strings.test.gradeM3Desc },
  { value: "m4_6", label: strings.test.gradeM46Label, desc: strings.test.gradeM46Desc },
];

export function GradeIntro({
  value,
  onChange,
  onStart,
  draft,
  onResumeDraft,
  onDiscardDraft,
}: Props) {
  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 space-y-6 duration-300">
      {/* การ์ดทำต่อจากคำตอบที่เซฟไว้บนเครื่อง (ป้องกันหลุดกลางทางตอนทำ 60 ข้อ) */}
      {draft && onResumeDraft && onDiscardDraft && (
        <div className="bg-spark/25 border-foreground/20 rounded-2xl border-2 p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-0.5">
              <p className="font-heading text-sm font-bold">
                {strings.test.draftTitle}{" "}
                <span className="font-mono tabular-nums">
                  {draft.answeredCount} / {draft.total}
                </span>{" "}
                ข้อ ({strings.results.gradeBadge[draft.grade]})
              </p>
              <p className="text-muted-foreground text-xs">{strings.test.introTimeHint}</p>
            </div>
            <div className="flex items-center gap-2">
              <Button size="sm" onClick={onResumeDraft} className="flex-1 sm:flex-initial">
                {`${strings.test.draftResume} ${draft.nextQuestionNumber}`}
                <ArrowRight className="size-3.5" aria-hidden />
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={onDiscardDraft}
                aria-label={strings.test.draftRestart}
              >
                <RotateCcw className="size-3.5" aria-hidden />
              </Button>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-3 text-center">
        <HexagonMark
          showLetters
          animated
          title={strings.home.hexAlt}
          className="mx-auto w-24 sm:w-28"
        />
        <p className="text-muted-foreground font-mono text-xs font-semibold">
          {strings.test.introEyebrow}
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-balance sm:text-3xl">
          {strings.test.introTitle}
        </h1>
        <p className="text-muted-foreground mx-auto max-w-md text-sm text-balance sm:text-base">
          {strings.test.introDesc}
        </p>
      </div>

      <div className="grid gap-3">
        {options.map((option) => {
          const selected = value === option.value;
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange(option.value)}
              aria-pressed={selected}
              className={cn(
                "cursor-pointer rounded-2xl border-2 border-b-4 p-4 text-left transition-[background-color,border-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:translate-y-[2px] active:border-b-2",
                selected
                  ? "border-primary bg-accent text-accent-foreground"
                  : "border-border bg-card hover:bg-muted/70 hover:border-foreground/25",
              )}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="font-heading text-lg font-bold">{option.label}</div>
                  <div className="text-muted-foreground text-sm">{option.desc}</div>
                </div>
                <span
                  aria-hidden
                  className={cn(
                    "flex size-7 shrink-0 items-center justify-center rounded-xl border-2 transition-colors",
                    selected
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background",
                  )}
                >
                  {selected && <Check className="size-4" />}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      <div className="space-y-2.5">
        <Button size="lg" className="w-full" disabled={value == null} onClick={onStart}>
          {strings.test.start}
        </Button>
        <p className="text-muted-foreground text-center text-xs">{strings.test.introTimeHint}</p>
      </div>
    </div>
  );
}
