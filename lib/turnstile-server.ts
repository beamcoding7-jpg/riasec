import "server-only";

// ตรวจ token ของ Cloudflare Turnstile ฝั่ง server
// แยกไฟล์จาก lib/turnstile.ts เพราะไฟล์นั้นถูก import โดย client component —
// ถ้ารวมไว้ที่เดียว โค้ดที่แตะ secret จะถูก bundle เข้า client ไปด้วย
const SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

// คืน true = ผ่าน (หรือปิดใช้งานอยู่), false = token ไม่ถูกต้อง
// ไม่ตั้ง TURNSTILE_SECRET_KEY → ถือว่า flag ปิด ข้ามการตรวจ (พฤติกรรมเดิมก่อนเปิด CAPTCHA)
// เดิม Supabase Auth เป็นคนตรวจ token ให้ตอน signInAnonymously — หลังถอดล็อกอินต้องตรวจเอง
export async function verifyTurnstileToken(token?: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true;
  if (!token) return false;

  try {
    const res = await fetch(SITEVERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret, response: token }),
      cache: "no-store",
    });
    if (!res.ok) return false;

    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch {
    // Cloudflare ล่ม/เน็ตมีปัญหา → ปฏิเสธไว้ก่อน (fail closed) ผู้ใช้กดส่งใหม่ได้
    return false;
  }
}
