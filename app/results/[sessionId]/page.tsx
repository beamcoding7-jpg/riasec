import type { Metadata } from "next";
import Link from "next/link";

import { HexagonMark } from "@/components/HexagonMark";
import { dimColors } from "@/components/results/dim-colors";
import { DimensionSummary } from "@/components/results/DimensionSummary";
import {
  RecommendationTabs,
  type RecommendationTab,
} from "@/components/results/RecommendationTabs";
import { ResultWrappedCard } from "@/components/results/ResultWrappedCard";
import { RiasecRadar } from "@/components/results/RiasecRadar";
import { SaveToHistory } from "@/components/results/SaveToHistory";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getCareerRecs, getMajorRecs, getTrackRecs } from "@/lib/results/recommendations";
import { RIASEC_DIMENSIONS, rankDimensions } from "@/lib/riasec";
import { strings } from "@/lib/strings";
import { createAdminClient } from "@/lib/supabase/admin";
import { createPublicClient } from "@/lib/supabase/public";
import { sessionIdSchema } from "@/lib/test/schema";
import { cn } from "@/lib/utils";
import type { RiasecDimension } from "@/types";

// ผลเป็นข้อมูลส่วนบุคคล — กัน search engine index (§7.8)
export const metadata: Metadata = {
  title: strings.results.title,
  robots: { index: false, follow: false },
};

const LIMITS = { tracks: 6, careers: 10, majors: 10 } as const;

function isDimension(c: string): c is RiasecDimension {
  return (RIASEC_DIMENSIONS as readonly string[]).includes(c);
}

type Props = { params: Promise<{ sessionId: string }> };

export default async function ResultsPage({ params }: Props) {
  const { sessionId } = await params;

  // อ่านผลผ่าน service_role ฝั่ง server เท่านั้น; validate uuid ก่อน query
  const parsedId = sessionIdSchema.safeParse(sessionId);
  const query = parsedId.success
    ? await createAdminClient()
        .from("test_sessions")
        .select("holland_code, scores, grade_level, created_at")
        .eq("id", parsedId.data)
        .maybeSingle()
    : null;
  const session = query?.error ? null : (query?.data ?? null);

  if (!session) {
    return (
      <ResultsShell center>
        <div className="space-y-6 text-center">
          <div className="space-y-3">
            <HexagonMark className="mx-auto w-20 opacity-60" />
            <h1 className="text-2xl font-bold">{strings.results.notFound}</h1>
            <p className="text-muted-foreground">{strings.results.notFoundDesc}</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Button asChild>
              <Link href="/test">{strings.results.retake}</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/">{strings.common.home}</Link>
            </Button>
          </div>
        </div>
      </ResultsShell>
    );
  }

  const scores = (session.scores ?? {}) as Partial<Record<RiasecDimension, number>>;
  const fullScores = Object.fromEntries(
    RIASEC_DIMENSIONS.map((d) => [d, scores[d] ?? 0]),
  ) as Record<RiasecDimension, number>;
  const rankedAll = rankDimensions(fullScores);

  // top-3 ของผู้ใช้ = holland_code (authoritative จากตอน submit); fallback = rankedAll
  let topDims = (session.holland_code ?? "").split("").filter(isDimension);
  if (topDims.length < 3) {
    topDims = rankedAll.slice(0, 3);
  }

  const grade = session.grade_level === "m3" ? "m3" : "m4_6";

  // ดึงคำแนะนำตามช่วงชั้นด้วย public client (least privilege)
  const supabase = createPublicClient();
  const [tracks, careers, majors] =
    grade === "m3"
      ? await Promise.all([
          getTrackRecs(supabase, topDims, LIMITS.tracks),
          getCareerRecs(supabase, topDims, LIMITS.careers),
          Promise.resolve([]),
        ])
      : await Promise.all([
          Promise.resolve([]),
          getCareerRecs(supabase, topDims, LIMITS.careers),
          getMajorRecs(supabase, topDims, LIMITS.majors),
        ]);

  const tabs: RecommendationTab[] =
    grade === "m3"
      ? [
          {
            id: "tracks",
            title: strings.results.sectionTracks,
            description: strings.results.sectionTracksDesc,
            items: tracks,
          },
          {
            id: "careers",
            title: strings.results.sectionCareersBroad,
            description: strings.results.sectionCareersBroadDesc,
            items: careers,
          },
        ]
      : [
          {
            id: "careers",
            title: strings.results.sectionCareers,
            description: strings.results.sectionCareersDesc,
            items: careers,
          },
          {
            id: "majors",
            title: strings.results.sectionMajors,
            description: strings.results.sectionMajorsDesc,
            items: majors,
          },
        ];

  return (
    <ResultsShell>
      <div className="space-y-10">
        {/* หัวหน้า + การ์ดสรุปสไตล์ Spotify Wrapped พร้อมปุ่มแชร์/คัดลอกลิงก์ */}
        <div className="animate-in fade-in slide-in-from-bottom-2 space-y-5 duration-500">
          <div className="space-y-1 text-center">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {strings.results.title}
            </h1>
          </div>

          <ResultWrappedCard topDims={topDims} scores={scores} grade={grade} />
        </div>

        {/* Radar 6 ด้าน + แถบคะแนนเรียงมาก→น้อย พร้อมชื่อไทยและ tabular-nums */}
        <Card>
          <CardContent className="space-y-6">
            <RiasecRadar scores={scores} />
            <div className="space-y-3">
              <h2 className="font-heading text-base font-bold">{strings.results.scoresTitle}</h2>
              <div className="space-y-2.5">
                {rankedAll.map((dim) => {
                  const value = scores[dim] ?? 0;
                  const meta = strings.riasec.dimensions[dim];
                  const topRank = topDims.indexOf(dim);
                  return (
                    <div key={dim} className="flex items-center gap-3">
                      <span
                        className={cn(
                          "flex size-8 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold text-[#111113]",
                          dimColors[dim].bg,
                        )}
                      >
                        {dim}
                      </span>
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="flex items-center gap-1.5 font-medium">
                            <span>{meta.name}</span>
                            {topRank >= 0 && (
                              <span className="bg-spark text-spark-foreground py-0.2 rounded px-1.5 font-mono text-[10px] font-bold tabular-nums">
                                #{topRank + 1}
                              </span>
                            )}
                          </span>
                          <span className="font-mono font-semibold tabular-nums">{value}</span>
                        </div>
                        <div className="bg-muted h-2.5 overflow-hidden rounded-full">
                          <div
                            className={cn("h-full rounded-full", dimColors[dim].bg)}
                            style={{ width: `${value}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* บุคลิกเด่น (top-3) */}
        <DimensionSummary topDims={topDims} />

        {/* คำแนะนำแยกหมวดด้วย Segmented Tabs (เปิด Top-2 ให้เห็นเหตุผลทันที) */}
        <RecommendationTabs tabs={tabs} fromSessionId={sessionId} />

        {/* เก็บผลนี้ลงประวัติบนเครื่อง + ล้าง draft ที่ทำค้าง */}
        <SaveToHistory
          id={sessionId}
          createdAt={session.created_at}
          hollandCode={topDims.join("")}
          grade={grade}
        />

        <p className="text-muted-foreground bg-muted/60 border-border rounded-2xl border p-4 text-center text-sm">
          {strings.results.note}
        </p>

        <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Button asChild variant="outline">
            <Link href="/test">{strings.results.retake}</Link>
          </Button>
          <Button asChild variant="secondary">
            <Link href="/history">{strings.results.historyLink}</Link>
          </Button>
        </div>

        <p className="text-muted-foreground text-center text-xs">{strings.riasec.source}</p>
      </div>
    </ResultsShell>
  );
}

function ResultsShell({
  children,
  center = false,
}: {
  children: React.ReactNode;
  center?: boolean;
}) {
  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader />
      <main
        id="main-content"
        tabIndex={-1}
        className={cn(
          "mx-auto flex w-full max-w-2xl flex-1 flex-col px-4 py-8 sm:px-6",
          center && "justify-center",
        )}
      >
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
