import { NextResponse } from "next/server";

import { createPublicClient } from "@/lib/supabase/public";

// Health check: ยืนยันว่าแอปเชื่อมต่อ Supabase ได้จริง (ไม่เปิดเผยข้อมูลผู้ใช้)
// ยิง query เบาที่สุดไปตารางสาธารณะ — เดิมใช้ auth.getUser() แต่ตอนนี้ไม่มีระบบล็อกอินแล้ว
export async function GET() {
  const supabase = createPublicClient();
  const { error } = await supabase.from("riasec_questions").select("id").limit(1);

  if (error) {
    return NextResponse.json({ ok: false, reason: error.message }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
