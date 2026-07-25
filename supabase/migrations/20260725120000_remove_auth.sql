-- ถอดระบบล็อกอินออกทั้งหมด: ผลเทสไม่ผูกกับบัญชีผู้ใช้อีกต่อไป
-- โมเดลใหม่: test_sessions เข้าถึงได้เฉพาะฝั่ง server ผ่าน service_role
--            (RLS เปิดไว้แต่ไม่มี policy ใด ๆ → anon/authenticated แตะไม่ได้เลย)
--            ความลับของผลมาจาก uuid ของ session ที่เดาไม่ได้ (unlisted link)

-- ── 1) ลบ RLS policy แบบ ownership ทั้ง 4 ตัว (auth.uid() ใช้ไม่ได้แล้ว) ──
-- ต้องมาก่อน drop column เพราะ policy อ้างถึง user_id อยู่ (Postgres จะกัน drop)
drop policy if exists "own sessions - select" on public.test_sessions;
drop policy if exists "own sessions - insert" on public.test_sessions;
drop policy if exists "own sessions - update" on public.test_sessions;
drop policy if exists "own sessions - delete" on public.test_sessions;

-- ── 2) ปลดความเป็นเจ้าของ: ตัด FK → auth.users แล้ว drop คอลัมน์ ──
alter table public.test_sessions drop constraint if exists test_sessions_user_id_fkey;
drop index if exists public.idx_test_sessions_user_id;
alter table public.test_sessions drop column if exists user_id;

-- ── 3) เลิก cron ลบ anonymous users (ไม่มี anonymous user อีกแล้ว) ──
-- guard ด้วย do block เพราะ cron.unschedule จะ error ถ้า job ไม่มีอยู่
do $$
begin
  if exists (select 1 from cron.job where jobname = 'delete-old-anonymous-users') then
    perform cron.unschedule('delete-old-anonymous-users');
  end if;
end $$;

drop function if exists public.delete_old_anonymous_users();

-- ── 4) retention ของผลเทสเอง ──
-- เดิมผลถูกล้างโดยอ้อมตอนลบ anonymous user (30 วัน); ตอนนี้ไม่มีอะไรล้างให้
-- จึงต้องมี cron ของตัวเอง กัน DB บวมบน free tier (CLAUDE.md §7.1)
create or replace function public.delete_old_test_sessions()
returns void
language sql
security definer
set search_path = ''
as $func$
  delete from public.test_sessions
  where created_at < now() - interval '365 days';
$func$;

-- ห้ามเรียกผ่าน /rest/v1/rpc — Supabase grant execute ให้ anon/authenticated เป็นค่าเริ่มต้น
revoke all on function public.delete_old_test_sessions() from public, anon, authenticated;

comment on function public.delete_old_test_sessions() is
  'ลบผลเทสที่เก่ากว่า 365 วัน (เรียกโดย pg_cron รายวัน) — แทน delete_old_anonymous_users หลังถอดระบบล็อกอิน';

do $$
begin
  if exists (select 1 from cron.job where jobname = 'delete-old-test-sessions') then
    perform cron.unschedule('delete-old-test-sessions');
  end if;
end $$;

select cron.schedule(
  'delete-old-test-sessions',
  '30 3 * * *',
  $cron$ select public.delete_old_test_sessions(); $cron$
);
