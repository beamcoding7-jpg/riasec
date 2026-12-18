"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { ModeToggle } from "@/components/mode-toggle";
import { Button } from "@/components/ui/button";
import { strings } from "@/lib/strings";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/universities", label: strings.common.universities },
  { href: "/history", label: strings.common.history },
  { href: "/about", label: strings.common.aboutShort },
] as const;

// แถบนำทางฝั่ง client (ใช้ usePathname แสดง active state — ไม่แตะ cookie จึงไม่กระทบ static rendering)
export function HeaderNav() {
  const pathname = usePathname();

  return (
    <nav className="flex items-center gap-1 sm:gap-1.5" aria-label="เมนูหลัก">
      {navItems.map((item) => {
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "inline-flex h-11 items-center rounded-xl px-2.5 text-sm font-medium transition-colors sm:px-3",
              item.href === "/about" && "hidden sm:inline-flex",
              active
                ? "bg-muted text-foreground font-semibold"
                : "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
            )}
          >
            {item.label}
          </Link>
        );
      })}
      {pathname !== "/test" && (
        <Button size="sm" asChild className="ml-1 hidden h-10 px-3.5 sm:inline-flex">
          <Link href="/test">{strings.common.headerCta}</Link>
        </Button>
      )}
      <div className="ml-1">
        <ModeToggle />
      </div>
    </nav>
  );
}
