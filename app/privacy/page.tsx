import type { Metadata } from "next";

import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { Card, CardContent } from "@/components/ui/card";
import { strings } from "@/lib/strings";

const { privacy } = strings;

export const metadata: Metadata = {
  title: privacy.title,
  description: privacy.intro,
};

export default function PrivacyPage() {
  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader />

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-2xl flex-1 px-4 py-8 sm:px-6"
      >
        <div className="animate-in fade-in slide-in-from-bottom-2 space-y-8 duration-300">
          <div className="space-y-2">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{privacy.title}</h1>
            <p className="text-muted-foreground font-mono text-xs">{privacy.updated}</p>
          </div>

          <p className="text-muted-foreground text-base leading-relaxed">{privacy.intro}</p>

          <div className="space-y-3.5">
            {privacy.sections.map((section) => (
              <Card key={section.title} size="sm">
                <CardContent className="space-y-1.5">
                  <h2 className="font-heading text-base font-bold">{section.title}</h2>
                  <p className="text-muted-foreground text-sm leading-relaxed">{section.body}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <section className="space-y-2">
            <h2 className="text-lg font-bold">{privacy.contactTitle}</h2>
            <p className="text-muted-foreground text-sm leading-relaxed sm:text-base">
              {privacy.contactBody}
            </p>
          </section>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
