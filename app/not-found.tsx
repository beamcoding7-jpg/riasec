import Link from "next/link";

import { HexagonMark } from "@/components/HexagonMark";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { strings } from "@/lib/strings";

export default function NotFound() {
  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader />
      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center px-4 py-16 text-center"
      >
        <div className="space-y-6">
          <div className="space-y-3">
            <HexagonMark className="mx-auto w-20 opacity-70" />
            <p className="text-primary font-mono text-5xl font-bold tabular-nums">404</p>
            <h1 className="text-2xl font-bold tracking-tight">{strings.notFound.title}</h1>
            <p className="text-muted-foreground">{strings.notFound.desc}</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Button asChild>
              <Link href="/">{strings.notFound.home}</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/test">{strings.notFound.test}</Link>
            </Button>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
