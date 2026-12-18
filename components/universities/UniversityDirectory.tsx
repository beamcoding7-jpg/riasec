"use client";

import { useMemo, useState, type ReactNode } from "react";
import { ExternalLink, Search, Sparkles, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { strings } from "@/lib/strings";
import { regionOfProvince, REGIONS, type Region } from "@/lib/th/regions";
import { cn } from "@/lib/utils";

type Uni = {
  name: string;
  slug: string;
  province: string | null;
  type: string | null;
  is_featured: boolean;
  website: string | null;
};

const s = strings.universities;

// ค้นหาจากชื่อ/จังหวัด/ประเภท + กรองประเภท + กรองภูมิภาค (client island)
export function UniversityDirectory({ universities }: { universities: Uni[] }) {
  const [query, setQuery] = useState("");
  const [type, setType] = useState<string>("all");
  const [region, setRegion] = useState<Region | "other" | "all">("all");

  const types = useMemo(
    () => Array.from(new Set(universities.map((u) => u.type).filter(Boolean) as string[])),
    [universities],
  );

  // ภูมิภาคที่มีจริงในข้อมูล (เรียงตาม REGIONS)
  const availableRegions = useMemo(() => {
    const present = new Set<Region | "other">();
    for (const u of universities) {
      present.add(regionOfProvince(u.province) ?? "other");
    }
    const order: (Region | "other")[] = [...REGIONS, "other"];
    return order.filter((r) => present.has(r));
  }, [universities]);

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = universities.filter((u) => {
      if (type !== "all" && u.type !== type) return false;
      const uRegion = regionOfProvince(u.province) ?? "other";
      if (region !== "all" && uRegion !== region) return false;
      if (q) {
        const haystack = [u.name, u.province, u.type].filter(Boolean).join(" ").toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    const byRegion = new Map<Region | "other", Uni[]>();
    for (const u of filtered) {
      const r = regionOfProvince(u.province) ?? "other";
      const arr = byRegion.get(r) ?? [];
      arr.push(u);
      byRegion.set(r, arr);
    }
    for (const arr of byRegion.values()) {
      arr.sort(
        (a, b) =>
          Number(b.is_featured) - Number(a.is_featured) || a.name.localeCompare(b.name, "th"),
      );
    }

    const order: (Region | "other")[] = [...REGIONS, "other"];
    return order
      .filter((r) => byRegion.has(r))
      .map((r) => ({ region: r, items: byRegion.get(r)! }));
  }, [universities, query, type, region]);

  const total = groups.reduce((n, g) => n + g.items.length, 0);
  const hasFilter = query.trim().length > 0 || type !== "all" || region !== "all";

  function clearFilters() {
    setQuery("");
    setType("all");
    setRegion("all");
  }

  return (
    <div className="space-y-6">
      {/* ค้นหา + ตัวกรองประเภทและภูมิภาค */}
      <div className="space-y-3">
        <div className="relative">
          <Search
            className="text-muted-foreground pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2"
            aria-hidden
          />
          <Input
            type="search"
            inputMode="search"
            placeholder={s.searchPlaceholder}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="bg-card border-border h-12 rounded-xl border-2 pr-11 pl-10"
            aria-label={s.searchPlaceholder}
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="ล้างคำค้นหา"
              className="text-muted-foreground hover:text-foreground absolute top-1/2 right-1.5 flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg"
            >
              <X className="size-4" aria-hidden />
            </button>
          )}
        </div>

        {/* กรองประเภท */}
        <div className="flex flex-wrap gap-2">
          <FilterChip active={type === "all"} onClick={() => setType("all")}>
            {s.filterAll}
          </FilterChip>
          {types.map((t) => (
            <FilterChip key={t} active={type === t} onClick={() => setType(t)}>
              {t}
            </FilterChip>
          ))}
        </div>

        {/* กรองภูมิภาค — scroll แนวนอนบนมือถือได้ลื่น ไม่ดันความสูงหน้า */}
        <div className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
          <RegionChip active={region === "all"} onClick={() => setRegion("all")}>
            {s.regionAll}
          </RegionChip>
          {availableRegions.map((r) => (
            <RegionChip key={r} active={region === r} onClick={() => setRegion(r)}>
              {strings.regions[r]}
            </RegionChip>
          ))}
        </div>

        <div className="flex items-center justify-between gap-2 text-xs">
          <p className="text-muted-foreground font-mono tabular-nums">
            {total} {s.countSuffix}
          </p>
          {hasFilter && (
            <button
              type="button"
              onClick={clearFilters}
              className="text-link cursor-pointer font-semibold hover:underline"
            >
              {s.clearFilters}
            </button>
          )}
        </div>
      </div>

      {total === 0 ? (
        <div className="border-border bg-card space-y-4 rounded-2xl border-2 border-dashed p-10 text-center">
          <p className="text-muted-foreground text-sm">{s.empty}</p>
          {hasFilter && (
            <Button variant="outline" size="sm" onClick={clearFilters}>
              {s.clearFilters}
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-8">
          {groups.map((g) => (
            <section key={g.region} className="space-y-3">
              <h2 className="font-heading text-foreground flex items-center gap-2 text-base font-bold">
                <span>{strings.regions[g.region]}</span>
                <span className="bg-muted text-muted-foreground rounded-md px-2 py-0.5 font-mono text-xs tabular-nums">
                  {g.items.length}
                </span>
              </h2>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {g.items.map((u) => (
                  <UniversityCard key={u.slug} u={u} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "h-11 cursor-pointer rounded-xl border-2 px-4 text-sm font-semibold transition-colors",
        active
          ? "bg-primary text-primary-foreground border-primary-lip border-b-4"
          : "bg-card hover:bg-muted border-border text-foreground",
      )}
    >
      {children}
    </button>
  );
}

function RegionChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "h-9 shrink-0 cursor-pointer rounded-lg border px-3 text-xs font-semibold whitespace-nowrap transition-colors",
        active
          ? "bg-foreground text-background border-foreground"
          : "bg-muted/60 text-muted-foreground hover:text-foreground border-transparent",
      )}
    >
      {children}
    </button>
  );
}

function UniversityCard({ u }: { u: Uni }) {
  return (
    <Card
      size="sm"
      className={cn("h-full justify-between", u.is_featured && "border-foreground/25")}
    >
      <CardContent className="flex h-full flex-col justify-between gap-3">
        <div className="space-y-2">
          <div className="flex items-start justify-between gap-2">
            <p className="font-heading text-sm leading-snug font-bold">{u.name}</p>
          </div>
          <p className="text-muted-foreground text-xs">
            {[u.province, u.type].filter(Boolean).join(" · ")}
          </p>
          {u.is_featured && (
            <span className="bg-spark text-spark-foreground inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-bold">
              <Sparkles className="size-3" aria-hidden />
              {s.featured}
            </span>
          )}
        </div>
        {u.website && (
          <a
            href={u.website}
            target="_blank"
            rel="noopener noreferrer"
            className="text-link inline-flex min-h-11 items-center gap-1 text-xs font-semibold hover:underline"
          >
            {s.visitSite}
            <ExternalLink className="size-3.5" aria-hidden />
          </a>
        )}
      </CardContent>
    </Card>
  );
}
