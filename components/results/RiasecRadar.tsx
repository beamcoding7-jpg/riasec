import { RIASEC_DIMENSIONS } from "@/lib/riasec";
import { strings } from "@/lib/strings";
import { cn } from "@/lib/utils";
import type { RiasecDimension } from "@/types";

import { dimColors } from "./dim-colors";

// Radar/hexagon chart แบบ SVG เขียนเอง (RSC ล้วน) — แสดงทั้งตัวอักษร + คะแนนตรงมุมแกน
const WIDTH = 280;
const HEIGHT = 250;
const CX = WIDTH / 2;
const CY = HEIGHT / 2;
const MAX_R = 80;
const LABEL_R = MAX_R + 24;
const RINGS = [25, 50, 75, 100];

function pointAt(index: number, radius: number): { x: number; y: number } {
  const angle = ((-90 + index * 60) * Math.PI) / 180;
  return { x: CX + radius * Math.cos(angle), y: CY + radius * Math.sin(angle) };
}

function polygonPoints(radius: number): string {
  return RIASEC_DIMENSIONS.map((_, i) => {
    const p = pointAt(i, radius);
    return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
  }).join(" ");
}

function clamp(v: number): number {
  return Math.max(0, Math.min(100, v));
}

type Props = { scores: Partial<Record<RiasecDimension, number>> };

export function RiasecRadar({ scores }: Props) {
  const dims = RIASEC_DIMENSIONS.map((dim, i) => {
    const value = clamp(scores[dim] ?? 0);
    const meta = strings.riasec.dimensions[dim];
    const dataPt = pointAt(i, (value / 100) * MAX_R);
    const labelPt = pointAt(i, LABEL_R);
    return { dim, value, meta, dataPt, labelPt, i };
  });

  const dataPolygon = dims
    .map(({ dataPt }) => `${dataPt.x.toFixed(1)},${dataPt.y.toFixed(1)}`)
    .join(" ");

  const ariaLabel = `${strings.results.radarTitle}: ${dims
    .map(({ meta, value }) => `${meta.name} ${value}`)
    .join(", ")}`;

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      className="mx-auto h-auto w-full max-w-[320px]"
      role="img"
      aria-label={ariaLabel}
    >
      {/* วงระดับคะแนน (25 / 50 / 75 / 100) */}
      {RINGS.map((level) => (
        <polygon
          key={level}
          points={polygonPoints((level / 100) * MAX_R)}
          className="stroke-border fill-none"
          strokeWidth={1}
        />
      ))}

      {/* เส้นแกน */}
      {dims.map(({ dim }, i) => {
        const end = pointAt(i, MAX_R);
        return (
          <line
            key={dim}
            x1={CX}
            y1={CY}
            x2={end.x}
            y2={end.y}
            className="stroke-border"
            strokeWidth={1}
          />
        );
      })}

      {/* พื้นที่คะแนนจริง */}
      <g className="radar-draw">
        {dims.map(({ dim, dataPt }) => (
          <line
            key={`ray-${dim}`}
            x1={CX}
            y1={CY}
            x2={dataPt.x}
            y2={dataPt.y}
            className={dimColors[dim].stroke}
            strokeWidth={3}
            strokeLinecap="round"
            opacity={0.9}
          />
        ))}

        <polygon
          points={dataPolygon}
          className="fill-primary/14 stroke-primary/70"
          strokeWidth={2}
          strokeLinejoin="round"
        />

        {dims.map(({ dim, dataPt }) => (
          <circle
            key={dim}
            cx={dataPt.x}
            cy={dataPt.y}
            r={4.5}
            className={cn(dimColors[dim].fill, "stroke-card")}
            strokeWidth={1.5}
          />
        ))}
      </g>

      {/* ป้ายมุม: ตัวอักษร + ตัวเลขคะแนนอ่านชัดทันที */}
      {dims.map(({ dim, meta, value, labelPt }) => {
        const anchor = labelPt.x > CX + 8 ? "start" : labelPt.x < CX - 8 ? "end" : "middle";
        return (
          <text
            key={dim}
            x={labelPt.x}
            y={labelPt.y}
            textAnchor={anchor}
            dominantBaseline="middle"
            className="fill-foreground font-mono text-[12px] font-bold"
          >
            {meta.letter} · {value}
          </text>
        );
      })}
    </svg>
  );
}
