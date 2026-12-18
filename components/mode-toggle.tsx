"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

import { Button } from "@/components/ui/button";

// ปุ่มสลับธีมสว่าง/มืด — สลับไอคอนด้วย CSS (dark:) จึงไม่ต้องพึ่ง mounted state
export function ModeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <Button
      variant="outline"
      size="icon"
      aria-label="สลับธีมสว่าง/มืด"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      <Sun className="hidden size-4.5 dark:block" aria-hidden />
      <Moon className="block size-4.5 dark:hidden" aria-hidden />
    </Button>
  );
}
