import { HexagonMark } from "@/components/HexagonMark";
import { strings } from "@/lib/strings";
import { cn } from "@/lib/utils";

type Props = {
  current: number;
  total: number;
  answeredCount: number;
  milestoneMessage?: string | null;
};

const STAGES = 4; // แบ่ง 60 ข้อเป็น 4 ด่าน (ด่านละ 15 ข้อ) สไตล์ Duolingo

function cheerFor(pct: number): string {
  const c = strings.test.cheer;
  if (pct >= 90) return c.almost;
  if (pct >= 75) return c.threeQuarter;
  if (pct >= 50) return c.half;
  if (pct >= 25) return c.quarter;
  return c.start;
}

function estimateRemainingLabel(remainingQuestions: number): string {
  // เฉลี่ย ~5 วินาทีต่อข้อ
  const mins = Math.ceil((remainingQuestions * 5) / 60);
  if (mins <= 1) return strings.test.remainingLessThanMin;
  return `${strings.test.remainingPrefix} ${mins} ${strings.test.remainingUnit}`;
}

// แถบความคืบหน้า 4 ด่าน + ตัวเลข "ข้อ X / N" + เวลาที่เหลือโดยประมาณ + Milestone Banner
export function TestProgress({ current, total, answeredCount, milestoneMessage }: Props) {
  const pct = total > 0 ? (current / total) * 100 : 0;
  const remaining = Math.max(0, total - answeredCount);
  const charge = 0.45 + (pct / 100) * 0.55;
  const perStage = total > 0 ? total / STAGES : 15;

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2 text-sm">
        <div className="flex items-center gap-2">
          <span className="font-mono font-semibold tabular-nums">
            {`${strings.test.progressPrefix} ${current} / ${total}`}
          </span>
          <span className="text-muted-foreground hidden text-xs sm:inline">
            · {estimateRemainingLabel(remaining)}
          </span>
        </div>

        <span className="flex items-center gap-1.5 font-mono text-sm font-semibold tabular-nums">
          {Math.round(pct)}%
          <span
            aria-hidden
            style={{ opacity: charge }}
            className="inline-flex transition-opacity duration-300"
          >
            <HexagonMark className="w-5" />
          </span>
        </span>
      </div>

      {/* 4-Stage Segmented Bar (ด่านละ 15 ข้อ) */}
      <div
        role="progressbar"
        aria-valuenow={Math.round(pct)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${strings.test.progressPrefix} ${current} / ${total}`}
        className="grid grid-cols-4 gap-1.5"
      >
        {Array.from({ length: STAGES }).map((_, idx) => {
          const stageStart = idx * perStage;
          const stageFill = Math.max(0, Math.min(1, (current - stageStart) / perStage));
          const completed = stageFill >= 1;
          return (
            <div key={idx} className="bg-muted h-2.5 overflow-hidden rounded-full">
              <div
                className={cn(
                  "h-full rounded-full transition-[transform,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                  completed ? "bg-riasec-s" : "bg-primary",
                )}
                style={{
                  transformOrigin: "left",
                  transform: `scaleX(${stageFill})`,
                }}
              />
            </div>
          );
        })}
      </div>

      {/* Milestone Toast หรือข้อความให้กำลังใจ */}
      <div className="min-h-6 text-center">
        {milestoneMessage ? (
          <p
            role="status"
            aria-live="polite"
            className="bg-spark text-spark-foreground animate-in fade-in inline-flex items-center rounded-lg px-3 py-0.5 text-xs font-bold duration-200"
          >
            {milestoneMessage}
          </p>
        ) : (
          <p className="text-muted-foreground text-xs">{cheerFor(pct)}</p>
        )}
      </div>
    </div>
  );
}
