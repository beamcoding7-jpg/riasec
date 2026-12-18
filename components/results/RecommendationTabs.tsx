"use client";

import { useState } from "react";

import { strings } from "@/lib/strings";
import { cn } from "@/lib/utils";

import { RecommendationCard, type Recommendation } from "./RecommendationCard";

export type RecommendationTab = {
  id: string;
  title: string;
  description: string;
  items: Recommendation[];
};

type Props = {
  tabs: RecommendationTab[];
  fromSessionId: string;
};

// แยกหมวดคำแนะนำด้วย Segmented Tabs เพื่อลดความยาวหน้าบนมือถือ ~50% และเปิด Top-2 ให้เห็นเหตุผลทันที
export function RecommendationTabs({ tabs, fromSessionId }: Props) {
  const [activeId, setActiveId] = useState(tabs[0]?.id ?? "");
  const active = tabs.find((t) => t.id === activeId) ?? tabs[0];

  if (!active) return null;

  return (
    <section className="space-y-5">
      {/* แถบเลือกหมวดแบบ Tactile */}
      <div
        role="tablist"
        aria-label="หมวดคำแนะนำ"
        className="bg-muted border-border grid grid-cols-2 gap-1.5 rounded-2xl border-2 p-1.5"
      >
        {tabs.map((tab) => {
          const selected = tab.id === active.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveId(tab.id)}
              className={cn(
                "flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-sm font-bold transition-[background-color,color,box-shadow] duration-150",
                selected
                  ? "bg-card text-foreground border-border border-2"
                  : "text-muted-foreground hover:text-foreground border-2 border-transparent",
              )}
            >
              <span className="truncate">{tab.title}</span>
              <span className="bg-muted text-muted-foreground rounded-md px-1.5 py-0.5 font-mono text-xs tabular-nums">
                {tab.items.length}
              </span>
            </button>
          );
        })}
      </div>

      {/* เนื้อหาหมวดที่เลือก */}
      <div role="tabpanel" className="space-y-4">
        <div className="space-y-1">
          <h2 className="text-xl font-bold tracking-tight">{active.title}</h2>
          <p className="text-muted-foreground text-sm">{active.description}</p>
        </div>

        {active.items.length === 0 ? (
          <p className="text-muted-foreground bg-muted/60 rounded-xl p-4 text-sm">
            {strings.results.emptyRecs}
          </p>
        ) : (
          <div className="space-y-3">
            {active.items.map((rec, idx) => (
              <RecommendationCard
                key={rec.id}
                rec={rec}
                featured={idx < 2}
                defaultOpen={idx < 2}
                fromSessionId={fromSessionId}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
