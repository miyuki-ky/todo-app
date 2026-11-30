-- ===== ToDo アプリ用のテーブル（新しく作る場合） =====
-- Supabase の管理画面「SQL Editor」にこのファイルの中身を貼り付けて「Run」を押してください。
-- ※ すでにログイン機能なしの版でテーブルを作っている場合は、
--   こちらではなく migrate_add_login.sql を実行してください。

create table if not exists public.todos (
  id         bigint generated always as identity primary key,
  -- タスクの持ち主。追加したときにログイン中のユーザーIDが自動で入る
  user_id    uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  text       text        not null check (char_length(text) between 1 and 100),
  completed  boolean     not null default false,
  created_at timestamptz not null default now()
);

create index if not exists todos_user_id_idx on public.todos (user_id);

-- ログインしたユーザー（authenticated）だけがテーブルを使えるようにする
revoke all on table public.todos from anon;
grant select, insert, update, delete on table public.todos to authenticated;
grant usage, select on sequence public.todos_id_seq to authenticated;

-- 行レベルセキュリティ（RLS）：自分のタスクだけ読み書きできる
alter table public.todos enable row level security;

drop policy if exists "users can read own todos"   on public.todos;
drop policy if exists "users can insert own todos" on public.todos;
drop policy if exists "users can update own todos" on public.todos;
drop policy if exists "users can delete own todos" on public.todos;

create policy "users can read own todos"   on public.todos for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "users can insert own todos" on public.todos for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "users can update own todos" on public.todos for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "users can delete own todos" on public.todos for delete to authenticated
  using ((select auth.uid()) = user_id);
