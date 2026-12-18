import { ArrowRight, ChevronDown } from "lucide-react";
import Link from "next/link";

import { strings } from "@/lib/strings";
import { cn } from "@/lib/utils";
import type { RiasecDimension } from "@/types";

import { dimColors } from "./dim-colors";

export type RecommendationBody = { label: string; text: string };

export type Recommendation = {
  id: string;
  title: string;
  badgeDim: RiasecDimension | null;
  subtitle: string | null;
  why: string | null;
  body: RecommendationBody[];
  href?: string;
};

type Props = {
  rec: Recommendation;
  featured?: boolean;
  defaultOpen?: boolean;
  fromSessionId?: string;
};

// การ์ดขยายได้ด้วย native <details> — โชว์เหตุผล "ทำไมถึงเหมาะ" preview ทันที และเปิด Top-2 อัตโนมัติ
export function RecommendationCard({
  rec,
  featured = false,
  defaultOpen = false,
  fromSessionId,
}: Props) {
  const color = rec.badgeDim ? dimColors[rec.badgeDim] : null;
  const letter = rec.badgeDim ? strings.riasec.dimensions[rec.badgeDim].letter : null;
  const detailHref =
    rec.href && fromSessionId ? `${rec.href}?from=${encodeURIComponent(fromSessionId)}` : rec.href;

  return (
    <details
      open={defaultOpen || undefined}
      className={cn(
        "bg-card border-border group overflow-hidden rounded-2xl border-2 border-l-6 transition-[border-color] duration-150",
        color ? color.border : "border-l-border",
      )}
    >
      <summary className="hover:bg-muted/40 flex cursor-pointer list-none items-start gap-3 p-4 transition-colors [&::-webkit-details-marker]:hidden">
        {letter && color && (
          <span
            className={cn(
              "mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl font-mono text-sm font-bold text-[#111113]",
              color.bg,
            )}
          >
            {letter}
          </span>
        )}
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-heading text-base leading-snug font-bold">{rec.title}</p>
            {featured && (
              <span className="bg-spark text-spark-foreground rounded-md px-2 py-0.5 text-[11px] font-bold">
                {strings.results.topMatchBadge}
              </span>
            )}
          </div>
          {rec.subtitle && <p className="text-muted-foreground text-sm">{rec.subtitle}</p>}
          {/* Preview เหตุผลให้เห็นทันทีตอนพับการ์ด (ซ่อนเมื่อกางออกเพื่อไม่ซ้ำกับกล่องเต็มด้านล่าง) */}
          {rec.why && (
            <p className="text-foreground/80 line-clamp-2 pt-0.5 text-xs leading-relaxed group-open:hidden">
              <span className="text-primary font-semibold">{strings.results.whyLabel}:</span>{" "}
              {rec.why}
            </p>
          )}
        </div>
        <ChevronDown
          className="text-muted-foreground mt-1 size-5 shrink-0 transition-transform duration-200 group-open:rotate-180"
          aria-hidden
        />
      </summary>

      <div className="border-border/60 space-y-3 border-t px-4 pt-3.5 pb-4">
        {rec.why && (
          <div className="bg-accent/70 border-primary/20 rounded-xl border p-3.5">
            <p className="text-accent-foreground text-xs font-bold">{strings.results.whyLabel}</p>
            <p className="mt-1 text-sm leading-relaxed">{rec.why}</p>
          </div>
        )}
        {rec.body.map((section) => (
          <div key={section.label}>
            <p className="text-muted-foreground text-xs font-semibold">{section.label}</p>
            <p className="mt-1 text-sm leading-relaxed">{section.text}</p>
          </div>
        ))}
        {detailHref && (
          <Link
            href={detailHref}
            className="text-link inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold hover:underline"
          >
            {strings.results.detailLink}
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        )}
      </div>
    </details>
  );
}
