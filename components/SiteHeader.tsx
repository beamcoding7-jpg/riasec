import Link from "next/link";

import { HeaderNav } from "@/components/HeaderNav";
import { HexagonMark } from "@/components/HexagonMark";
import { strings } from "@/lib/strings";

// Header ร่วมทุกหน้า — ล็อกความกว้าง max-w-5xl คงที่เพื่อไม่ให้โลโก้/เมนูกระโดดเมื่อเปลี่ยนหน้า
export function SiteHeader() {
  return (
    <header className="border-border/70 bg-background/90 sticky top-0 z-30 border-b backdrop-blur-sm">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="font-heading flex h-11 items-center gap-2.5 text-lg font-bold tracking-tight"
        >
          <HexagonMark className="size-7 shrink-0" />
          <span>{strings.common.appName}</span>
        </Link>
        <HeaderNav />
      </div>
    </header>
  );
}
