import Link from "next/link";

import { HexagonMark } from "@/components/HexagonMark";
import { strings } from "@/lib/strings";

// Footer ร่วมทุกหน้า (ยกเว้นหน้าทำแบบทดสอบ Focus Mode) — ล็อก max-w-5xl ให้ตรงกับ Header
export function SiteFooter() {
  return (
    <footer className="border-border mt-16 border-t-2">
      <div className="text-muted-foreground mx-auto w-full max-w-5xl px-4 py-10 text-sm sm:px-6">
        <div className="flex flex-col gap-8 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-sm space-y-2">
            <p className="font-heading text-foreground flex items-center gap-2 text-base font-bold">
              <HexagonMark className="size-5 shrink-0" />
              {strings.common.appName}
            </p>
            <p className="text-xs leading-relaxed">{strings.footer.tagline}</p>
          </div>

          <nav
            className="grid grid-cols-2 gap-x-8 gap-y-1 sm:flex sm:flex-wrap sm:gap-6"
            aria-label="ลิงก์ส่วนท้าย"
          >
            <Link
              href="/test"
              className="hover:text-foreground inline-flex min-h-11 items-center font-medium transition-colors"
            >
              {strings.footer.startTest}
            </Link>
            <Link
              href="/about"
              className="hover:text-foreground inline-flex min-h-11 items-center font-medium transition-colors"
            >
              {strings.footer.about}
            </Link>
            <Link
              href="/universities"
              className="hover:text-foreground inline-flex min-h-11 items-center font-medium transition-colors"
            >
              {strings.footer.universities}
            </Link>
            <Link
              href="/history"
              className="hover:text-foreground inline-flex min-h-11 items-center font-medium transition-colors"
            >
              {strings.common.history}
            </Link>
            <Link
              href="/privacy"
              className="hover:text-foreground inline-flex min-h-11 items-center font-medium transition-colors"
            >
              {strings.footer.privacy}
            </Link>
          </nav>
        </div>

        <div className="border-border/70 mt-8 flex flex-col gap-1 border-t pt-6 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p>{strings.footer.sourceCredit}</p>
          <p>
            {strings.footer.freeLine} · {strings.footer.rights}
          </p>
        </div>
      </div>
    </footer>
  );
}
