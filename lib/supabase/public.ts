import { createClient } from "@supabase/supabase-js";

import type { Database } from "@/types/database";

// Client อ่านเนื้อหาสาธารณะ (คำถาม/อาชีพ/สาขา/มหาลัย/mapping) — RLS policy "public read"
// ไม่ผูก cookie/session เพราะเว็บไม่มีระบบล็อกอินแล้ว → route ยังเรนเดอร์แบบ static ได้
// ⚠️ แตะ test_sessions ไม่ได้ (ตารางนั้นไม่มี policy ให้ anon) — ต้องใช้ createAdminClient ฝั่ง server
export function createPublicClient() {
  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
