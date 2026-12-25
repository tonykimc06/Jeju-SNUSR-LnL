create extension if not exists "pgcrypto";

create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  class_number integer not null check (class_number between 1 and 4),
  group_number integer not null check (group_number between 1 and 4),
  letter_group text check (letter_group in ('A', 'B', 'C', 'D', 'E', 'F')),
  student_number integer not null check (student_number between 1 and 25),
  balance integer not null default 0 check (balance >= 0),
  total_earned integer not null default 0 check (total_earned >= 0),
  total_spent integer not null default 0 check (total_spent >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (class_number, student_number)
);

create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  price integer not null check (price > 0),
  stock integer not null default 0 check (stock >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.missions (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  reward integer not null check (reward > 0),
  description text not null default '',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.admins (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text not null check (role in ('admin', 'store')),
  login_id text not null unique,
  password_hash text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id),
  amount integer not null,
  type text not null check (type in ('reward', 'purchase', 'refund', 'adjustment')),
  reason text not null,
  item_id uuid references public.items(id),
  item_quantity integer not null default 1 check (item_quantity > 0),
  created_by text not null,
  created_at timestamptz not null default now(),
  is_cancelled boolean not null default false,
  cancelled_at timestamptz,
  cancelled_by text
);

alter table public.students enable row level security;
alter table public.items enable row level security;
alter table public.missions enable row level security;
alter table public.admins enable row level security;
alter table public.transactions enable row level security;

create policy "public can read active missions" on public.missions for select using (is_active = true);
create policy "public can read active items" on public.items for select using (is_active = true);
create policy "service role manages students" on public.students for all using (auth.role() = 'service_role') with check (auth.role() = 'service_role');
create policy "service role manages items" on public.items for all using (auth.role() = 'service_role') with check (auth.role() = 'service_role');
create policy "service role manages missions" on public.missions for all using (auth.role() = 'service_role') with check (auth.role() = 'service_role');
create policy "service role manages admins" on public.admins for all using (auth.role() = 'service_role') with check (auth.role() = 'service_role');
create policy "service role manages transactions" on public.transactions for all using (auth.role() = 'service_role') with check (auth.role() = 'service_role');

insert into public.items (name, price, stock, is_active) values
  ('초코바', 50, 30, true),
  ('젤리', 50, 25, true),
  ('음료', 100, 20, true),
  ('제주 키링', 150, 15, true),
  ('간식세트', 200, 10, true)
on conflict do nothing;

insert into public.missions (title, reward, description, is_active) values
  ('OX 퀴즈 정답', 30, '퀴즈를 맞힌 학생에게 지급', true),
  ('환경 키워드 발표', 50, '환경 키워드를 발표하면 지급', true),
  ('가사 아이디어 제출', 70, '가사 아이디어를 제출하면 지급', true),
  ('4음보 가사 완성', 100, '4음보 가사를 완성하면 지급', true),
  ('콘티 완성', 100, '콘티를 완성하면 지급', true),
  ('촬영 참여', 100, '촬영에 참여하면 지급', true),
  ('환경 메시지 우수', 150, '우수 환경 메시지에 지급', true),
  ('최종 발표 참여', 100, '최종 발표에 참여하면 지급', true)
on conflict do nothing;

