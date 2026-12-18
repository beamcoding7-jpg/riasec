import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "group/button inline-flex shrink-0 cursor-pointer items-center justify-center rounded-xl border-2 border-transparent bg-clip-padding text-sm font-semibold whitespace-nowrap transition-[color,background-color,border-color,transform,box-shadow] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        // Primary Tactile (ขอบล่างหนาสไตล์ Duolingo ยุบลงเมื่อกด)
        default:
          "bg-primary text-primary-foreground border-primary-lip border-b-4 hover:brightness-105 active:translate-y-[2px] active:border-b-2",
        // Brand CTA เด่นสุด (เหมือน default แต่น้ำหนัก/ระยะเน้นขึ้น — ไม่มี purple gradient slop)
        brand:
          "bg-primary text-primary-foreground border-primary-lip border-b-4 hover:brightness-105 active:translate-y-[2px] active:border-b-2",
        // Spark = Volt Lime ตัดเด่นบนการ์ดสีเข้มสไตล์ Spotify Wrapped
        spark:
          "bg-spark text-spark-foreground border-foreground/25 border-b-4 hover:brightness-95 active:translate-y-[2px] active:border-b-2",
        outline:
          "border-border bg-card text-foreground border-b-4 hover:bg-muted active:translate-y-[2px] active:border-b-2",
        secondary:
          "bg-secondary text-secondary-foreground border-border/70 border-b-4 hover:bg-muted active:translate-y-[2px] active:border-b-2",
        ghost: "border-transparent hover:bg-muted hover:text-foreground active:scale-[0.98]",
        destructive:
          "bg-destructive/12 text-destructive border-destructive/30 hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20",
        link: "border-transparent text-link underline-offset-4 hover:underline",
      },
      size: {
        // ขนาดมาตรฐานผ่าน Touch Target ≥ 44px บนมือถือโดยไม่ต้อง override ซ้ำทุกหน้า
        default: "h-11 gap-2 px-4",
        xs: "h-8 gap-1 rounded-lg px-2.5 text-xs [&_svg:not([class*='size-'])]:size-3.5",
        sm: "h-9 gap-1.5 rounded-lg px-3 text-sm [&_svg:not([class*='size-'])]:size-4",
        lg: "h-12 gap-2 px-6 text-base",
        icon: "size-11",
        "icon-xs": "size-8 rounded-lg [&_svg:not([class*='size-'])]:size-3.5",
        "icon-sm": "size-11 rounded-xl",
        "icon-lg": "size-12",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot.Root : "button";

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
