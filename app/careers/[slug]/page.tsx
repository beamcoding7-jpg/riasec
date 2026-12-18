import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";

import { HexagonMark } from "@/components/HexagonMark";
import { dimColors } from "@/components/results/dim-colors";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { RIASEC_DIMENSIONS } from "@/lib/riasec";
import { strings } from "@/lib/strings";
import { createPublicClient } from "@/lib/supabase/public";
import { sessionIdSchema } from "@/lib/test/schema";
import { cn } from "@/lib/utils";
import type { RiasecDimension } from "@/types";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ from?: string }>;
};

function isDimension(c: string): c is RiasecDimension {
  return (RIASEC_DIMENSIONS as readonly string[]).includes(c);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const supabase = createPublicClient();
  const { data } = await supabase
    .from("careers")
    .select("name, short_desc")
    .eq("slug", slug)
    .maybeSingle();
  if (!data) return { title: strings.careers.notFound };
  const description = data.short_desc ?? undefined;
  const ogTitle = `${data.name} · RIASEC`;
  return {
    title: data.name,
    description,
    openGraph: { title: ogTitle, description },
    twitter: { title: ogTitle, description },
  };
}

export default async function CareerDetailPage({ params, searchParams }: Props) {
  const [{ slug }, { from }] = await Promise.all([params, searchParams]);
  const parsedFrom = from ? sessionIdSchema.safeParse(from) : null;
  const backHref = parsedFrom?.success ? `/results/${parsedFrom.data}` : "/history";
  const backLabel = parsedFrom?.success
    ? strings.careers.backToResults
    : strings.careers.backToHistory;

  const supabase = createPublicClient();
  const { data: career } = await supabase
    .from("careers")
    .select("name, holland_code, short_desc, detail, source")
    .eq("slug", slug)
    .maybeSingle();

  if (!career) {
    return (
      <DetailShell>
        <div className="space-y-6 py-10 text-center">
          <div className="space-y-3">
            <HexagonMark className="mx-auto w-20 opacity-60" />
            <h1 className="text-2xl font-bold">{strings.careers.notFound}</h1>
            <p className="text-muted-foreground">{strings.careers.notFoundDesc}</p>
          </div>
          <Button asChild>
            <Link href="/test">{strings.careers.ctaTest}</Link>
          </Button>
        </div>
      </DetailShell>
    );
  }

  const codeDims = (career.holland_code ?? "").split("").filter(isDimension);
  const primaryDim = codeDims[0] ?? null;
  const relatedMajors = primaryDim ? await getRelatedMajors(supabase, primaryDim) : [];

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
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{career.name}</h1>
          {career.short_desc && (
            <p className="text-muted-foreground text-base leading-relaxed">{career.short_desc}</p>
          )}
        </div>

        {/* Holland Code ของอาชีพ */}
        {codeDims.length > 0 && (
          <Card size="sm">
            <CardContent className="space-y-3">
              <h2 className="text-muted-foreground font-mono text-xs font-bold">
                {strings.careers.hollandLabel}
              </h2>
              <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center sm:gap-5">
                <HexagonMark
                  showLetters
                  highlight={codeDims}
                  title={`${career.name} · ${codeDims.join("")}`}
                  className="w-28 shrink-0"
                />
                <div className="flex flex-wrap justify-center gap-2 sm:justify-start">
                  {codeDims.map((dim, i) => {
                    const d = strings.riasec.dimensions[dim];
                    return (
                      <span
                        key={`${dim}-${i}`}
                        className="bg-background border-border inline-flex items-center gap-2 rounded-xl border-2 py-1.5 pr-3 pl-1.5 text-sm font-medium"
                      >
                        <span
                          className={cn(
                            "flex size-7 items-center justify-center rounded-lg font-mono text-xs font-bold text-[#111113]",
                            dimColors[dim].bg,
                          )}
                        >
                          {dim}
                        </span>
                        {d.name}
                      </span>
                    );
                  })}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* รายละเอียดอาชีพ */}
        {career.detail && (
          <Card>
            <CardContent className="space-y-2">
              <h2 className="font-heading text-base font-bold">{strings.careers.aboutLabel}</h2>
              <p className="text-sm leading-relaxed sm:text-base">{career.detail}</p>
            </CardContent>
          </Card>
        )}

        {/* สาขาที่เกี่ยวข้อง */}
        {relatedMajors.length > 0 && (
          <section className="space-y-3">
            <div className="space-y-1">
              <h2 className="text-lg font-bold">{strings.careers.relatedMajors}</h2>
              <p className="text-muted-foreground text-sm">{strings.careers.relatedMajorsDesc}</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {relatedMajors.map((m) => (
                <Link
                  key={m.slug}
                  href={
                    parsedFrom?.success
                      ? `/majors/${m.slug}?from=${encodeURIComponent(parsedFrom.data)}`
                      : `/majors/${m.slug}`
                  }
                  className="block"
                >
                  <Card interactive size="sm" className="h-full min-h-11">
                    <CardContent className="space-y-1">
                      <p className="font-heading leading-snug font-bold">{m.name}</p>
                      {m.university && (
                        <p className="text-muted-foreground text-xs">{m.university}</p>
                      )}
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Conversion CTA สำหรับคนเข้าตรงจาก Google หรืออยากเช็กความแมตช์ */}
        <div className="relative overflow-hidden rounded-3xl border-2 border-[#2a2a30] bg-[#161618] p-6 text-[#FAF8F4]">
          <HexagonMark className="pointer-events-none absolute -top-8 -right-8 w-36 opacity-20" />
          <div className="relative space-y-4">
            <div className="space-y-1">
              <h2 className="text-lg font-bold sm:text-xl">{strings.careers.ctaTitle}</h2>
              <p className="text-sm text-[#b8b6b0]">{strings.careers.ctaDesc}</p>
            </div>
            <Button variant="spark" asChild className="w-full sm:w-auto">
              <Link href="/test">
                {strings.careers.ctaTest}
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </Button>
          </div>
        </div>

        {career.source && (
          <p className="text-muted-foreground text-xs">แหล่งอ้างอิง: {career.source}</p>
        )}
      </div>
    </DetailShell>
  );
}

type Supabase = ReturnType<typeof createPublicClient>;

async function getRelatedMajors(supabase: Supabase, dim: RiasecDimension) {
  const { data } = await supabase
    .from("riasec_major_map")
    .select("weight, major:majors(name, slug, faculty:faculties(university:universities(name)))")
    .eq("dimension", dim)
    .order("weight", { ascending: false })
    .limit(40);

  const seen = new Set<string>();
  const out: { name: string; slug: string; university: string | null }[] = [];
  for (const row of data ?? []) {
    const m = row.major;
    if (!m?.slug || seen.has(m.name)) continue;
    seen.add(m.name);
    out.push({ name: m.name, slug: m.slug, university: m.faculty?.university?.name ?? null });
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
