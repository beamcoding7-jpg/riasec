import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ExternalLink } from "lucide-react";

import { HexagonMark } from "@/components/HexagonMark";
import { dimColors } from "@/components/results/dim-colors";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { strings } from "@/lib/strings";
import { createPublicClient } from "@/lib/supabase/public";
import { sessionIdSchema } from "@/lib/test/schema";
import { cn } from "@/lib/utils";
import type { RiasecDimension } from "@/types";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ from?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const supabase = createPublicClient();
  const { data } = await supabase
    .from("majors")
    .select("name, what_you_learn")
    .eq("slug", slug)
    .maybeSingle();
  if (!data) return { title: strings.majors.notFound };
  const description = data.what_you_learn ?? undefined;
  const ogTitle = `${data.name} · RIASEC`;
  return {
    title: data.name,
    description,
    openGraph: { title: ogTitle, description },
    twitter: { title: ogTitle, description },
  };
}

export default async function MajorDetailPage({ params, searchParams }: Props) {
  const [{ slug }, { from }] = await Promise.all([params, searchParams]);
  const parsedFrom = from ? sessionIdSchema.safeParse(from) : null;
  const backHref = parsedFrom?.success ? `/results/${parsedFrom.data}` : "/history";
  const backLabel = parsedFrom?.success
    ? strings.majors.backToResults
    : strings.majors.backToHistory;

  const supabase = createPublicClient();
  const { data: major } = await supabase
    .from("majors")
    .select(
      "id, name, what_you_learn, career_paths, source, faculty:faculties(name, university:universities(name, province, website))",
    )
    .eq("slug", slug)
    .maybeSingle();

  if (!major) {
    return (
      <DetailShell>
        <div className="space-y-6 py-10 text-center">
          <div className="space-y-3">
            <HexagonMark className="mx-auto w-20 opacity-60" />
            <h1 className="text-2xl font-bold">{strings.majors.notFound}</h1>
            <p className="text-muted-foreground">{strings.majors.notFoundDesc}</p>
          </div>
          <Button asChild>
            <Link href="/test">{strings.majors.ctaTest}</Link>
          </Button>
        </div>
      </DetailShell>
    );
  }

  const uni = major.faculty?.university ?? null;
  const facultyLine = [major.faculty?.name, uni?.name].filter(Boolean).join(" · ");

  const { data: topDim } = await supabase
    .from("riasec_major_map")
    .select("dimension")
    .eq("major_id", major.id)
    .order("weight", { ascending: false })
    .limit(1)
    .maybeSingle();

  const relatedCareers = topDim ? await getRelatedCareers(supabase, topDim.dimension) : [];
  const topDimension = (topDim?.dimension ?? null) as RiasecDimension | null;

  return (
    <DetailShell>
      <div className="animate-in fade-in slide-in-from-bottom-2 space-y-8 duration-300">
        <div className="space-y-3">
          <Button asChild variant="ghost" size="sm" className="-ml-3">
            <Link href={backHref}>
              <ArrowLeft className="size-4" aria-hidden />
              {backLabel}
            </Link>
          </Button>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{major.name}</h1>
          {facultyLine && (
            <p className="text-muted-foreground text-base">
              {strings.majors.atUniversity} {facultyLine}
              {uni?.province ? ` · ${uni.province}` : ""}
            </p>
          )}
          {uni?.website && (
            <a
              href={uni.website}
              target="_blank"
              rel="noopener noreferrer"
              className="text-link inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold hover:underline"
            >
              {strings.universities.visitSite}
              <ExternalLink className="size-3.5" aria-hidden />
            </a>
          )}
        </div>

        {/* มิติเด่น */}
        {topDimension && (
          <Card size="sm">
            <CardContent className="space-y-3">
              <h2 className="text-muted-foreground font-mono text-xs font-bold">
                {strings.majors.topDimLabel}
              </h2>
              <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center sm:gap-5">
                <HexagonMark
                  showLetters
                  highlight={[topDimension]}
                  title={`${major.name} · ${topDimension}`}
                  className="w-28 shrink-0"
                />
                <span className="bg-background border-border inline-flex items-center gap-2 rounded-xl border-2 py-1.5 pr-3 pl-1.5 text-sm font-medium">
                  <span
                    className={cn(
                      "flex size-7 items-center justify-center rounded-lg font-mono text-xs font-bold text-[#111113]",
                      dimColors[topDimension].bg,
                    )}
                  >
                    {topDimension}
                  </span>
                  {strings.riasec.dimensions[topDimension].name}
                </span>
              </div>
            </CardContent>
          </Card>
        )}

        {major.what_you_learn && (
          <Card>
            <CardContent className="space-y-2">
              <h2 className="font-heading text-base font-bold">{strings.majors.learnLabel}</h2>
              <p className="text-sm leading-relaxed sm:text-base">{major.what_you_learn}</p>
            </CardContent>
          </Card>
        )}

        {major.career_paths && (
          <Card>
            <CardContent className="space-y-2">
              <h2 className="font-heading text-base font-bold">{strings.majors.pathsLabel}</h2>
              <p className="text-sm leading-relaxed sm:text-base">{major.career_paths}</p>
            </CardContent>
          </Card>
        )}

        {relatedCareers.length > 0 && (
          <section className="space-y-3">
            <div className="space-y-1">
              <h2 className="text-lg font-bold">{strings.majors.relatedCareers}</h2>
              <p className="text-muted-foreground text-sm">{strings.majors.relatedCareersDesc}</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {relatedCareers.map((c) => (
                <Link
                  key={c.slug}
                  href={
                    parsedFrom?.success
                      ? `/careers/${c.slug}?from=${encodeURIComponent(parsedFrom.data)}`
                      : `/careers/${c.slug}`
                  }
                  className="block"
                >
                  <Card interactive size="sm" className="h-full min-h-11">
                    <CardContent>
                      <p className="font-heading leading-snug font-bold">{c.name}</p>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Conversion CTA */}
        <div className="relative overflow-hidden rounded-3xl border-2 border-[#2a2a30] bg-[#161618] p-6 text-[#FAF8F4]">
          <HexagonMark className="pointer-events-none absolute -top-8 -right-8 w-36 opacity-20" />
          <div className="relative space-y-4">
            <div className="space-y-1">
              <h2 className="text-lg font-bold sm:text-xl">{strings.majors.ctaTitle}</h2>
              <p className="text-sm text-[#b8b6b0]">{strings.majors.ctaDesc}</p>
            </div>
            <Button variant="spark" asChild className="w-full sm:w-auto">
              <Link href="/test">
                {strings.majors.ctaTest}
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </Button>
          </div>
        </div>

        {major.source && (
          <p className="text-muted-foreground text-xs">แหล่งอ้างอิง: {major.source}</p>
        )}
      </div>
    </DetailShell>
  );
}

type Supabase = ReturnType<typeof createPublicClient>;

async function getRelatedCareers(supabase: Supabase, dim: RiasecDimension) {
  const { data } = await supabase
    .from("riasec_career_map")
    .select("weight, career:careers(name, slug)")
    .eq("dimension", dim)
    .order("weight", { ascending: false })
    .limit(30);

  const seen = new Set<string>();
  const out: { name: string; slug: string }[] = [];
  for (const row of data ?? []) {
    const c = row.career;
    if (!c?.slug || seen.has(c.name)) continue;
    seen.add(c.name);
    out.push({ name: c.name, slug: c.slug });
    if (out.length >= 6) break;
  }
  return out;
}

function DetailShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader />
      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-2xl flex-1 px-4 py-8 sm:px-6"
      >
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
