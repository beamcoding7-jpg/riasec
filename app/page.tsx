import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { HexagonMark } from "@/components/HexagonMark";
import { HeroPreviewCard } from "@/components/home/HeroPreviewCard";
import { dimColors } from "@/components/results/dim-colors";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { RIASEC_DIMENSIONS } from "@/lib/riasec";
import { strings } from "@/lib/strings";
import { cn } from "@/lib/utils";

const { home } = strings;

export default function Home() {
  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader />

      <main id="main-content" tabIndex={-1} className="flex-1">
        {/* Hero — Mobile-first: Headline + CTA ขึ้นก่อน above-the-fold, การ์ดตัวอย่างตามหลัง; Desktop แบ่ง 7/5 */}
        <section className="mx-auto w-full max-w-5xl px-4 pt-8 pb-14 sm:px-6 sm:pt-14 sm:pb-20">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-8">
            <div className="animate-in fade-in slide-in-from-bottom-2 space-y-6 text-left duration-500 lg:col-span-7">
              <div className="space-y-4">
                <p className="text-muted-foreground font-mono text-xs font-semibold tracking-wide sm:text-sm">
                  {home.heroEyebrow}
                </p>
                <h1 className="text-4xl leading-[1.12] font-bold tracking-tight text-balance sm:text-5xl lg:text-[3.5rem]">
                  {home.heroTitleLead}{" "}
                  <span className="text-primary inline-block">{home.heroTitleAccent}</span>
                </h1>
                <p className="text-muted-foreground max-w-xl text-base leading-relaxed sm:text-lg">
                  {home.heroLead}
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <Button size="lg" variant="brand" asChild className="w-full sm:w-auto">
                  <Link href="/test">
                    {home.ctaStart}
                    <ArrowRight className="size-4" aria-hidden />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild className="w-full sm:w-auto">
                  <Link href="/about">{home.ctaAbout}</Link>
                </Button>
              </div>

              <p className="text-muted-foreground text-xs sm:text-sm">{home.trustLine}</p>
            </div>

            <div className="flex justify-center lg:col-span-5 lg:justify-end">
              <HeroPreviewCard />
            </div>
          </div>
        </section>

        {/* วิธีใช้งาน 3 ขั้น */}
        <section className="bg-muted/45 border-border border-y-2">
          <div className="mx-auto w-full max-w-5xl px-4 py-14 sm:px-6 sm:py-16">
            <div className="mb-8 space-y-2 sm:mb-10">
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{home.howTitle}</h2>
              <p className="text-muted-foreground text-sm sm:text-base">{home.howLead}</p>
            </div>
            <ol className="grid gap-4 sm:grid-cols-3 sm:gap-5">
              {home.steps.map((step, i) => (
                <li key={step.title}>
                  <Card className="h-full">
                    <CardContent className="space-y-3">
                      <span className="bg-spark text-spark-foreground border-foreground/20 flex size-10 items-center justify-center rounded-xl border-2 font-mono text-base font-bold tabular-nums">
                        0{i + 1}
                      </span>
                      <h3 className="text-base font-bold">{step.title}</h3>
                      <p className="text-muted-foreground text-sm leading-relaxed">{step.desc}</p>
                    </CardContent>
                  </Card>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* 6 มิติ RIASEC */}
        <section className="mx-auto w-full max-w-5xl px-4 py-14 sm:px-6 sm:py-16">
          <div className="mb-8 space-y-2 sm:mb-10">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{home.dimsTitle}</h2>
            <p className="text-muted-foreground max-w-2xl text-sm sm:text-base">{home.dimsLead}</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {RIASEC_DIMENSIONS.map((dim) => {
              const d = strings.riasec.dimensions[dim];
              return (
                <Card key={dim} className="h-full">
                  <CardContent className="flex gap-3.5">
                    <span
                      className={cn(
                        "flex size-11 shrink-0 items-center justify-center rounded-xl font-mono text-lg font-bold text-[#111113]",
                        dimColors[dim].bg,
                      )}
                    >
                      {d.letter}
                    </span>
                    <div className="space-y-1">
                      <p className="font-heading font-bold">
                        {d.name}{" "}
                        <span className="text-muted-foreground font-sans text-xs font-normal">
                          {d.en}
                        </span>
                      </p>
                      <p className="text-muted-foreground text-sm leading-relaxed">{d.blurb}</p>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        {/* CTA ปิดท้าย — Dark Wrapped Poster Block (ไม่มี purple gradient slop) */}
        <section className="mx-auto w-full max-w-5xl px-4 pb-16 sm:px-6 sm:pb-20">
          <div className="relative overflow-hidden rounded-3xl border-2 border-[#2a2a30] bg-[#161618] px-6 py-10 text-[#FAF8F4] sm:px-10 sm:py-12">
            <HexagonMark className="pointer-events-none absolute -top-12 -right-12 w-56 opacity-20 sm:w-72" />
            <div className="relative flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
              <div className="max-w-xl space-y-2">
                <h2 className="text-2xl font-bold tracking-tight text-balance sm:text-3xl">
                  {home.footerCtaTitle}
                </h2>
                <p className="text-sm text-[#b8b6b0] sm:text-base">{home.footerCtaDesc}</p>
              </div>
              <Button size="lg" variant="spark" asChild className="w-full shrink-0 sm:w-auto">
                <Link href="/test">
                  {home.ctaStart}
                  <ArrowRight className="size-4" aria-hidden />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
