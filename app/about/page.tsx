import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { InteractiveHexagon } from "@/components/about/InteractiveHexagon";
import { HexagonMark } from "@/components/HexagonMark";
import { dimColors } from "@/components/results/dim-colors";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { RIASEC_DIMENSIONS } from "@/lib/riasec";
import { strings } from "@/lib/strings";
import { cn } from "@/lib/utils";

const { about } = strings;

export const metadata: Metadata = {
  title: about.title,
  description: about.metaDescription,
};

export default function AboutPage() {
  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader />

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-2xl flex-1 px-4 py-8 sm:px-6"
      >
        <div className="animate-in fade-in slide-in-from-bottom-2 space-y-10 duration-300">
          <div className="space-y-3">
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{about.title}</h1>
            <p className="text-muted-foreground text-base leading-relaxed">{about.lead}</p>
          </div>

          {/* หกเหลี่ยมแบบโต้ตอบได้ — แทนที่การวาง HexagonMark ซ้ำ 2 ดวง */}
          <section className="space-y-3">
            <h2 className="text-xl font-bold tracking-tight">{about.hexagonTitle}</h2>
            <p className="text-muted-foreground text-sm leading-relaxed sm:text-base">
              {about.hexagonBody}
            </p>
            <InteractiveHexagon />
          </section>

          {/* 6 มิติ */}
          <section className="space-y-4">
            <h2 className="text-xl font-bold tracking-tight">{about.dimsTitle}</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {RIASEC_DIMENSIONS.map((dim) => {
                const d = strings.riasec.dimensions[dim];
                return (
                  <Card key={dim} size="sm" className="h-full">
                    <CardContent className="flex gap-3">
                      <span
                        className={cn(
                          "flex size-10 shrink-0 items-center justify-center rounded-xl font-mono text-base font-bold text-[#111113]",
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

          <Section title={about.howTitle} body={about.howBody} />
          <Section title={about.codeTitle} body={about.codeBody} />

          {/* Dark Wrapped Poster CTA */}
          <div className="relative overflow-hidden rounded-3xl border-2 border-[#2a2a30] bg-[#161618] p-6 text-[#FAF8F4] sm:p-8">
            <HexagonMark className="pointer-events-none absolute -top-10 -right-10 w-44 opacity-20" />
            <div className="relative space-y-4">
              <div className="space-y-1">
                <h2 className="text-xl font-bold sm:text-2xl">{about.ctaTitle}</h2>
                <p className="text-sm text-[#b8b6b0]">{about.ctaBody}</p>
              </div>
              <Button variant="spark" size="lg" asChild className="w-full sm:w-auto">
                <Link href="/test">
                  {about.ctaButton}
                  <ArrowRight className="size-4" aria-hidden />
                </Link>
              </Button>
            </div>
          </div>

          <p className="text-muted-foreground text-center text-xs">{strings.riasec.source}</p>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}

function Section({ title, body }: { title: string; body: string }) {
  return (
    <section className="space-y-2">
      <h2 className="text-xl font-bold tracking-tight">{title}</h2>
      <p className="text-muted-foreground text-sm leading-relaxed sm:text-base">{body}</p>
    </section>
  );
}
