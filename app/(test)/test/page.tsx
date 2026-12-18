import type { Metadata } from "next";
import Link from "next/link";

import { HexagonMark } from "@/components/HexagonMark";
import { ModeToggle } from "@/components/mode-toggle";
import { TestFlow, type TestQuestion } from "@/components/test/TestFlow";
import { createPublicClient } from "@/lib/supabase/public";
import { strings } from "@/lib/strings";

export const metadata: Metadata = {
  title: "ทำแบบทดสอบ",
  description:
    "ตอบคำถามความสนใจ 60 ข้อ ใช้เวลา 5 นาที เพื่อค้นหา Holland Code และแนวทางอนาคตที่เหมาะกับคุณ",
};

// Focus Mode สำหรับหน้าทำแบบทดสอบ — Header กระชับ + padding พอดี viewport ไม่ล้นขอบล่าง
export default async function TestPage() {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("riasec_questions")
    .select("id, text")
    .eq("active", true)
    .order("display_order", { ascending: true });

  const questions: TestQuestion[] | null = data;

  return (
    <div className="flex flex-1 flex-col">
      <header className="border-border/70 border-b">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-2.5 sm:px-6">
          <Link
            href="/"
            className="font-heading flex h-11 items-center gap-2 text-lg font-bold tracking-tight"
          >
            <HexagonMark className="size-6 shrink-0" />
            {strings.common.appName}
          </Link>
          <ModeToggle />
        </div>
      </header>

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center px-4 py-3 sm:py-5"
      >
        {error ? (
          <p className="text-muted-foreground text-center">{strings.test.loadError}</p>
        ) : !questions || questions.length === 0 ? (
          <p className="text-muted-foreground text-center">{strings.test.empty}</p>
        ) : (
          <TestFlow questions={questions} />
        )}
      </main>
    </div>
  );
}
