import { Card, CardContent } from "@/components/ui/card";
import { strings } from "@/lib/strings";
import { cn } from "@/lib/utils";
import type { RiasecDimension } from "@/types";

import { dimColors } from "./dim-colors";

// สรุป "บุคลิกเด่นของคุณ" จาก top-3 ด้าน — แสดงอันดับ #1 #2 #3 + สีประจำด้าน + คำอธิบาย
type Props = { topDims: RiasecDimension[] };

export function DimensionSummary({ topDims }: Props) {
  const top = topDims.slice(0, 3);
  const names = top.map((dim) => strings.riasec.dimensions[dim].name);

  return (
    <section className="space-y-4">
      <div className="space-y-1">
        <h2 className="text-xl font-bold tracking-tight">{strings.results.summaryTitle}</h2>
        <p className="text-muted-foreground text-sm">
          {strings.results.summaryLead}{" "}
          <span className="text-foreground font-semibold">{names.join(" · ")}</span>
        </p>
      </div>

      <ul className="space-y-3">
        {top.map((dim, idx) => {
          const meta = strings.riasec.dimensions[dim];
          return (
            <li key={dim}>
              <Card size="sm">
                <CardContent className="flex items-start gap-3.5">
                  <span
                    className={cn(
                      "flex size-10 shrink-0 items-center justify-center rounded-xl font-mono text-base font-bold text-[#111113]",
                      dimColors[dim].bg,
                    )}
                  >
                    {meta.letter}
                  </span>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="bg-muted text-muted-foreground rounded-md px-1.5 py-0.5 font-mono text-[11px] font-bold tabular-nums">
                        #{idx + 1}
                      </span>
                      <p className="font-heading font-bold">
                        {meta.name}{" "}
                        <span className="text-muted-foreground font-sans text-xs font-normal">
                          {meta.en}
                        </span>
                      </p>
                    </div>
                    <p className="text-muted-foreground text-sm leading-relaxed">{meta.blurb}</p>
                  </div>
                </CardContent>
              </Card>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
