-- ===== ToDo アプリ用のテーブル =====
-- Supabase の管理画面「SQL Editor」にこのファイルの中身を貼り付けて「Run」を押してください。

create table if not exists public.todos (
  id         bigint generated always as identity primary key,
  text       text        not null check (char_length(text) between 1 and 100),
  completed  boolean     not null default false,
  created_at timestamptz not null default now()
);

-- 匿名ユーザー（anon）がこのテーブルを使えるように許可する
-- （新しい Supabase プロジェクトでは自動で許可されないことがあるため、明示的に付与）
grant select, insert, update, delete on table public.todos to anon;
grant usage, select on sequence public.todos_id_seq to anon;

-- 行レベルセキュリティ（RLS）を有効にする
alter table public.todos enable row level security;

-- ログイン機能はまだないので、匿名ユーザー（anon）に読み書きを許可する
-- ※ アプリのURLとキーを知っている人なら誰でも読み書きできる状態です。
--   他の人に公開する場合はログイン機能を追加して、このポリシーを変更してください。
drop policy if exists "anon can read todos"   on public.todos;
drop policy if exists "anon can insert todos" on public.todos;
drop policy if exists "anon can update todos" on public.todos;
drop policy if exists "anon can delete todos" on public.todos;

create policy "anon can read todos"   on public.todos for select to anon using (true);
create policy "anon can insert todos" on public.todos for insert to anon with check (true);
create policy "anon can update todos" on public.todos for update to anon using (true) with check (true);
create policy "anon can delete todos" on public.todos for delete to anon using (true);
