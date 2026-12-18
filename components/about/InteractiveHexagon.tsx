"use client";

import { useState } from "react";

import { dimColors } from "@/components/results/dim-colors";
import { Card, CardContent } from "@/components/ui/card";
import { RIASEC_DIMENSIONS } from "@/lib/riasec";
import { strings } from "@/lib/strings";
import { cn } from "@/lib/utils";
import type { RiasecDimension } from "@/types";

const CENTER = 100;
const RADIUS = 72;

function vertexAt(index: number): { x: number; y: number } {
  const angle = ((-90 + index * 60) * Math.PI) / 180;
  return { x: CENTER + RADIUS * Math.cos(angle), y: CENTER + RADIUS * Math.sin(angle) };
}

// หกเหลี่ยมแบบโต้ตอบได้บนหน้า /about — กดเลือกแต่ละด้านเพื่อดู "ด้านติดกัน (คล้ายกัน)" และ "ด้านตรงข้าม (ต่างขั้ว)"
export function InteractiveHexagon() {
  const [selected, setSelected] = useState<RiasecDimension>("R");

  const selectedIndex = RIASEC_DIMENSIONS.indexOf(selected);
  const prevDim = RIASEC_DIMENSIONS[(selectedIndex + 5) % 6];
  const nextDim = RIASEC_DIMENSIONS[(selectedIndex + 1) % 6];
  const oppositeDim = RIASEC_DIMENSIONS[(selectedIndex + 3) % 6];

  const verts = RIASEC_DIMENSIONS.map((dim, i) => ({ dim, i, ...vertexAt(i) }));
  const outline = verts.map((v) => `${v.x.toFixed(1)},${v.y.toFixed(1)}`).join(" ");

  const selPt = verts[selectedIndex];
  const prevPt = verts[(selectedIndex + 5) % 6];
  const nextPt = verts[(selectedIndex + 1) % 6];
  const oppPt = verts[(selectedIndex + 3) % 6];

  const selMeta = strings.riasec.dimensions[selected];
  const adjNames = [prevDim, nextDim].map((d) => `${d} (${strings.riasec.dimensions[d].name})`);
  const oppMeta = strings.riasec.dimensions[oppositeDim];

  return (
    <Card>
      <CardContent className="space-y-5">
        <p className="text-muted-foreground text-center text-xs">{strings.about.hexagonHint}</p>

        <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center">
          <svg
            viewBox="0 0 200 200"
            className="w-52 shrink-0 overflow-visible"
            role="img"
            aria-label={strings.home.hexAlt}
          >
            {/* กรอบหกเหลี่ยมฐาน */}
            <polygon points={outline} className="fill-muted/40 stroke-border" strokeWidth={2} />

            {/* เส้นเชื่อมด้านตรงข้าม (เส้นประ) */}
            <line
              x1={selPt.x}
              y1={selPt.y}
              x2={oppPt.x}
              y2={oppPt.y}
              className="stroke-muted-foreground/60"
              strokeWidth={2}
              strokeDasharray="5 5"
            />

            {/* เส้นเชื่อมด้านติดกัน (เส้นทึบสีเด่น) */}
            <line
              x1={selPt.x}
              y1={selPt.y}
              x2={prevPt.x}
              y2={prevPt.y}
              className="stroke-primary"
              strokeWidth={3.5}
              strokeLinecap="round"
            />
            <line
              x1={selPt.x}
              y1={selPt.y}
              x2={nextPt.x}
              y2={nextPt.y}
              className="stroke-primary"
              strokeWidth={3.5}
              strokeLinecap="round"
            />

            {/* ปุ่มมุมทั้ง 6 (กดเปลี่ยนด้านที่เลือกได้) */}
            {verts.map((v) => {
              const isSelected = v.dim === selected;
              const isAdj = v.dim === prevDim || v.dim === nextDim;
              const isOpp = v.dim === oppositeDim;
              return (
                <g
                  key={v.dim}
                  role="button"
                  tabIndex={0}
                  aria-pressed={isSelected}
                  aria-label={`${v.dim} ${strings.riasec.dimensions[v.dim].name}`}
                  onClick={() => setSelected(v.dim)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelected(v.dim);
                    }
                  }}
                  className="cursor-pointer outline-none"
                >
                  {isSelected && (
                    <circle
                      cx={v.x}
                      cy={v.y}
                      r={24}
                      className="stroke-foreground fill-none"
                      strokeWidth={2.5}
                    />
                  )}
                  <circle
                    cx={v.x}
                    cy={v.y}
                    r={isSelected ? 20 : 17}
                    className={cn(
                      dimColors[v.dim].fill,
                      !isSelected && !isAdj && !isOpp && "opacity-35",
                    )}
                  />
                  <text
                    x={v.x}
                    y={v.y}
                    textAnchor="middle"
                    dominantBaseline="central"
                    className="fill-[#111113] font-mono text-[15px] font-bold select-none"
                  >
                    {v.dim}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* รายละเอียดความสัมพันธ์ของด้านที่เลือก */}
          <div className="min-w-0 flex-1 space-y-3">
            <div className="flex items-center gap-2.5">
              <span
                className={cn(
                  "flex size-9 shrink-0 items-center justify-center rounded-xl font-mono text-base font-bold text-[#111113]",
                  dimColors[selected].bg,
                )}
              >
                {selected}
              </span>
              <div>
                <p className="font-heading text-base font-bold">{selMeta.name}</p>
                <p className="text-muted-foreground text-xs">{selMeta.en}</p>
              </div>
            </div>

            <p className="text-muted-foreground text-sm leading-relaxed">{selMeta.blurb}</p>

            <div className="space-y-1.5 pt-1 text-xs">
              <p>
                <span className="text-primary font-bold">
                  {strings.about.hexagonAdjacentLabel}:
                </span>{" "}
                <span className="text-foreground font-medium">{adjNames.join(" · ")}</span>
              </p>
              <p>
                <span className="text-muted-foreground font-bold">
                  {strings.about.hexagonOppositeLabel}:
                </span>{" "}
                <span className="text-foreground font-medium">
                  {oppositeDim} ({oppMeta.name})
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* แถบปุ่มเลือกด้านบนมือถือ (แตะง่าย 44px) */}
        <div className="grid grid-cols-6 gap-1.5">
          {RIASEC_DIMENSIONS.map((dim) => {
            const active = dim === selected;
            return (
              <button
                key={dim}
                type="button"
                onClick={() => setSelected(dim)}
                aria-pressed={active}
                className={cn(
                  "flex h-11 cursor-pointer items-center justify-center rounded-xl border-2 font-mono text-sm font-bold transition-colors",
                  active
                    ? cn(dimColors[dim].bg, "border-foreground text-[#111113]")
                    : "bg-muted/60 text-muted-foreground hover:text-foreground border-transparent",
                )}
              >
                {dim}
              </button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
