import type { Metadata } from "next";

import { HistoryList } from "@/components/history/HistoryList";
import { SiteHeader } from "@/components/SiteHeader";
import { strings } from "@/lib/strings";

export const metadata: Metadata = { title: strings.history.title };

// เปลือกหน้า (server) — รายการจริงอยู่ใน HistoryList เพราะข้อมูลอยู่ใน localStorage ของเครื่องผู้ใช้
export default function HistoryPage() {
  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-xl flex-1 px-4 py-8">
        <div className="animate-in fade-in slide-in-from-bottom-2 space-y-6 duration-500">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold tracking-tight">{strings.history.title}</h1>
            <p className="text-muted-foreground text-sm">{strings.history.lead}</p>
          </div>

          <HistoryList />
        </div>
      </main>
    </div>
  );
}
