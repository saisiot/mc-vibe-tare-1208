-- 가계부 표 (로그인 전 판) — 로그인 없이 누구나 읽고·쓰고·지울 수 있다. 연습 데이터만 넣는다.
-- 로그인 전 연습 프로젝트용이다. SQL 전문을 검토한 뒤 Code의 Supabase MCP로 적용을 요청하고 승인한다.
create table if not exists public.ledger (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  date date not null,
  kind text not null check (kind in ('수입', '지출')),
  item text not null,
  amount integer not null check (amount > 0)
);

alter table public.ledger enable row level security;

-- 2026-10-30 이후 새 표는 권한(GRANT)을 직접 줘야 앱에서 보인다(없으면 42501).
grant select, insert, delete on public.ledger to anon, authenticated;

drop policy if exists "누구나 읽기" on public.ledger;
drop policy if exists "누구나 추가" on public.ledger;
drop policy if exists "누구나 삭제" on public.ledger;
create policy "누구나 읽기" on public.ledger for select to anon, authenticated using (true);
create policy "누구나 추가" on public.ledger for insert to anon, authenticated with check (true);
create policy "누구나 삭제" on public.ledger for delete to anon, authenticated using (true);
