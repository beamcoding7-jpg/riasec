import type { Metadata } from "next";

import { HistoryList } from "@/components/history/HistoryList";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { strings } from "@/lib/strings";

export const metadata: Metadata = { title: strings.history.title };

export default function HistoryPage() {
  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader />
      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-2xl flex-1 px-4 py-8 sm:px-6"
      >
        <div className="animate-in fade-in slide-in-from-bottom-2 space-y-6 duration-300">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {strings.history.title}
            </h1>
            <p className="text-muted-foreground text-sm sm:text-base">{strings.history.lead}</p>
          </div>

          <HistoryList />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
