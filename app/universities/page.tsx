import type { Metadata } from "next";

import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { UniversityDirectory } from "@/components/universities/UniversityDirectory";
import { strings } from "@/lib/strings";
import { createPublicClient } from "@/lib/supabase/public";

export const metadata: Metadata = {
  title: strings.universities.title,
  description: strings.universities.lead,
};

export default async function UniversitiesPage() {
  const supabase = createPublicClient();
  const { data } = await supabase
    .from("universities")
    .select("name, slug, province, type, is_featured, website")
    .order("is_featured", { ascending: false })
    .order("name", { ascending: true });

  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader />
      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6"
      >
        <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
          <div className="mb-6 space-y-2">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {strings.universities.title}
            </h1>
            <p className="text-muted-foreground max-w-2xl text-sm sm:text-base">
              {strings.universities.lead}
            </p>
          </div>
          <UniversityDirectory universities={data ?? []} />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
