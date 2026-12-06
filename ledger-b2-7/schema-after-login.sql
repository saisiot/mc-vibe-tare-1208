-- 가계부 표 (로그인 후 판) — 로그인한 사람이 자기 기록만 읽고·쓰고·지운다.
-- 로그인 전 판을 이미 실행했어도, 처음이어도 이것만 실행하면 된다. 두 번 실행해도 괜찮다.
create table if not exists public.ledger (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  date date not null,
  kind text not null check (kind in ('수입', '지출')),
  item text not null,
  amount integer not null check (amount > 0)
);

-- 기록한 사람 칸. 새 기록에는 로그인한 사람의 id가 자동으로 들어간다.
-- 이 칸이 생기기 전에 넣은 기록은 user_id가 비어 있어서, 로그인 뒤 목록에서 보이지 않는다(정상).
alter table public.ledger add column if not exists user_id uuid references auth.users (id) default auth.uid();

alter table public.ledger enable row level security;

-- 로그인 안 한 방문자(anon)의 권한은 뺀다.
revoke all on public.ledger from anon;
grant select, insert, delete on public.ledger to authenticated;

drop policy if exists "누구나 읽기" on public.ledger;
drop policy if exists "누구나 추가" on public.ledger;
drop policy if exists "누구나 삭제" on public.ledger;
drop policy if exists "내 기록 읽기" on public.ledger;
drop policy if exists "내 기록 추가" on public.ledger;
drop policy if exists "내 기록 삭제" on public.ledger;
create policy "내 기록 읽기" on public.ledger for select to authenticated using (auth.uid() = user_id);
create policy "내 기록 추가" on public.ledger for insert to authenticated with check (auth.uid() = user_id);
create policy "내 기록 삭제" on public.ledger for delete to authenticated using (auth.uid() = user_id);
