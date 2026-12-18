import { HexagonMark } from "@/components/HexagonMark";
import { dimColors } from "@/components/results/dim-colors";
import { strings } from "@/lib/strings";
import { cn } from "@/lib/utils";
import type { RiasecDimension } from "@/types";

const SAMPLE_DIMS: { dim: RiasecDimension; score: number }[] = [
  { dim: "I", score: 92 },
  { dim: "A", score: 85 },
  { dim: "S", score: 74 },
];

const { home } = strings;

// การ์ดตัวอย่างผลสไตล์ Spotify Wrapped บน Hero — พิสูจน์คุณค่าที่ผู้ใช้จะได้ภายใน 2 วินาที (RSC ล้วน)
export function HeroPreviewCard() {
  const topLetters = SAMPLE_DIMS.map((d) => d.dim);

  return (
    <div
      aria-label={home.previewLabel}
      className="bg-card border-foreground/15 relative w-full max-w-md rounded-3xl border-2 border-b-4 p-5 sm:p-6"
    >
      {/* หัวการ์ด: ป้ายตัวอย่าง + ช่วงชั้น */}
      <div className="mb-4 flex items-center justify-between gap-2">
        <span className="bg-spark text-spark-foreground inline-flex items-center rounded-lg px-2.5 py-1 font-mono text-xs font-bold tracking-wide">
          {home.previewGrade}
        </span>
        <span className="text-muted-foreground font-mono text-xs">{home.previewLabel}</span>
      </div>

      {/* ตัวตนตัวอย่าง: หกเหลี่ยม + Holland Code I·A·S */}
      <div className="bg-muted/60 border-border flex items-center gap-4 rounded-2xl border p-4">
        <HexagonMark
          showLetters
          animated
          highlight={topLetters}
          title={home.hexAlt}
          className="w-24 shrink-0 sm:w-28"
        />
        <div className="min-w-0 space-y-2">
          <div className="flex items-center gap-1.5">
            {topLetters.map((dim) => (
              <span
                key={dim}
                className={cn(
                  "flex size-9 items-center justify-center rounded-lg font-mono text-lg font-bold text-[#111113]",
                  dimColors[dim].bg,
                )}
              >
                {dim}
              </span>
            ))}
          </div>
          <p className="font-heading text-base leading-snug font-bold">{home.previewTitle}</p>
        </div>
      </div>

      {/* บาร์คะแนน top-3 ตัวอย่าง */}
      <div className="mt-4 space-y-2.5">
        {SAMPLE_DIMS.map(({ dim, score }) => {
          const meta = strings.riasec.dimensions[dim];
          return (
            <div key={dim} className="flex items-center gap-2.5 text-xs">
              <span className="w-24 shrink-0 truncate font-medium">
                <span className="font-mono font-bold">{dim}</span> {meta.name}
              </span>
              <div className="bg-muted h-2 flex-1 overflow-hidden rounded-full">
                <div
                  className={cn("h-full rounded-full", dimColors[dim].bg)}
                  style={{ width: `${score}%` }}
                />
              </div>
              <span className="text-muted-foreground w-8 text-right font-mono font-semibold tabular-nums">
                {score}
              </span>
            </div>
          );
        })}
      </div>

      {/* ตัวอย่างคำแนะนำอาชีพ + คณะ */}
      <div className="border-border mt-4 space-y-2 border-t pt-4">
        <div className="flex flex-wrap gap-1.5">
          {home.previewCareers.map((career) => (
            <span
              key={career}
              className="bg-secondary text-secondary-foreground rounded-lg px-2.5 py-1 text-xs font-medium"
            >
              {career}
            </span>
          ))}
        </div>
        <p className="text-muted-foreground truncate text-xs">{home.previewMajor}</p>
      </div>
    </div>
  );
}
