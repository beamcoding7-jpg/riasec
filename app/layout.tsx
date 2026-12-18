import type { Metadata } from "next";
import { IBM_Plex_Sans_Thai, Anuphan, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { siteDescription, siteName, siteUrl } from "@/lib/site";
import { strings } from "@/lib/strings";

// ฟอนต์เนื้อความไทย (self-host โดย next/font) — จัดสระ/วรรณยุกต์คมชัด อ่านง่ายบนมือถือ
const ibmPlexSansThai = IBM_Plex_Sans_Thai({
  variable: "--font-sans",
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

// ฟอนต์ display ไทย (หัวเรื่อง) — เรขาคณิต โมเดิร์น มีคาแรกเตอร์ Gen-Z
const anuphan = Anuphan({
  variable: "--font-display",
  subsets: ["thai", "latin"],
  weight: ["600", "700"],
  display: "swap",
});

// ฟอนต์ mono สำหรับตัวเลข/โค้ด/ตัวนับข้อ (ใช้คู่กับ tabular-nums)
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const defaultTitle = "RIASEC — รู้สายที่ใช่ อาชีพที่ชอบ ใน 5 นาที";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: defaultTitle,
    template: "%s · RIASEC",
  },
  description: siteDescription,
  applicationName: siteName,
  openGraph: {
    type: "website",
    locale: "th_TH",
    siteName,
    title: defaultTitle,
    description: siteDescription,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: defaultTitle,
    description: siteDescription,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="th"
      suppressHydrationWarning
      className={`${ibmPlexSansThai.variable} ${anuphan.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {/* Skip link (a11y) — ข้ามแถบนำทางไปเนื้อหาหลักด้วยคีย์บอร์ด */}
          <a
            href="#main-content"
            className="focus:bg-primary focus:text-primary-foreground focus:ring-ring sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-xl focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:ring-2 focus:outline-none"
          >
            {strings.a11y.skipToContent}
          </a>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
