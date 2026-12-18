import { ImageResponse } from "next/og";

// OG image แบบ dynamic (next/og) — signature = หกเหลี่ยม Holland (R-I-A-S-E-C) บนพื้น Wrapped Stage Dark
// ใช้ข้อความ Latin + สี sRGB (satori ไม่มีฟอนต์ไทย/ไม่รู้จัก oklch var)
export const alt = "RIASEC — รู้สายที่ใช่ อาชีพที่ชอบ ใน 5 นาที";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const letters: { c: string; bg: string }[] = [
  { c: "R", bg: "#ff6b4a" },
  { c: "I", bg: "#38bdf8" },
  { c: "A", bg: "#f472b6" },
  { c: "S", bg: "#4ade80" },
  { c: "E", bg: "#fbbf24" },
  { c: "C", bg: "#a78bfa" },
];

const CENTER = 50;
const RADIUS = 37;
const HEX_SIZE = 320;
const DOT = 58;

const verts = letters.map((l, i) => {
  const angle = ((-90 + i * 60) * Math.PI) / 180;
  return {
    ...l,
    x: CENTER + RADIUS * Math.cos(angle),
    y: CENTER + RADIUS * Math.sin(angle),
  };
});
const outline = verts.map((v) => `${v.x.toFixed(1)},${v.y.toFixed(1)}`).join(" ");

export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "64px 88px",
        background: "#161618",
        color: "#faf8f4",
        fontFamily: "sans-serif",
      }}
    >
      {/* ฝั่งซ้าย: ข้อความแบรนด์ + ป้าย Volt Lime */}
      <div style={{ display: "flex", flexDirection: "column", gap: 22, maxWidth: 620 }}>
        <div
          style={{
            display: "flex",
            alignSelf: "flex-start",
            background: "#d4f765",
            color: "#111113",
            padding: "10px 20px",
            borderRadius: 12,
            fontSize: 22,
            fontWeight: 800,
            letterSpacing: 2,
          }}
        >
          FREE · 5 MIN · 60 QUESTIONS
        </div>
        <div style={{ display: "flex", fontSize: 108, fontWeight: 800, letterSpacing: 2 }}>
          RIASEC
        </div>
        <div style={{ display: "flex", fontSize: 34, color: "#e4e2dc", lineHeight: 1.3 }}>
          Discover your Holland Code, study track, careers &amp; Thai universities.
        </div>
      </div>

      {/* ฝั่งขวา: หกเหลี่ยม 6 สีสไตล์โปสเตอร์ */}
      <div style={{ position: "relative", width: HEX_SIZE, height: HEX_SIZE, display: "flex" }}>
        <svg
          width={HEX_SIZE}
          height={HEX_SIZE}
          viewBox="0 0 100 100"
          style={{ position: "absolute", top: 0, left: 0 }}
        >
          {verts.map((v, i) => (
            <line
              key={`spoke-${i}`}
              x1={CENTER}
              y1={CENTER}
              x2={v.x}
              y2={v.y}
              stroke="rgba(255,255,255,0.22)"
              strokeWidth={1.2}
            />
          ))}
          <polygon
            points={outline}
            fill="rgba(255,255,255,0.06)"
            stroke="rgba(255,255,255,0.5)"
            strokeWidth={1.8}
          />
          {verts.map((v, i) => (
            <circle key={`dot-${i}`} cx={v.x} cy={v.y} r={10} fill={v.bg} />
          ))}
        </svg>
        {verts.map((v, i) => (
          <div
            key={`letter-${i}`}
            style={{
              position: "absolute",
              left: (v.x / 100) * HEX_SIZE - DOT / 2,
              top: (v.y / 100) * HEX_SIZE - DOT / 2,
              width: DOT,
              height: DOT,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 28,
              fontWeight: 800,
              color: "#111113",
            }}
          >
            {v.c}
          </div>
        ))}
      </div>
    </div>,
    { ...size },
  );
}
