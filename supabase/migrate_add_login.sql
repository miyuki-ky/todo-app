-- ===== ログイン機能の追加（既存のテーブルを作り変える） =====
-- ログイン機能なしの版で todos テーブルを作っている場合に、1回だけ実行してください。
-- 実行前に、アプリでユーザー登録を済ませておくと、手順③で既存タスクを自分のものにできます。

-- ① 持ち主の列を追加
alter table public.todos
  add column if not exists user_id uuid default auth.uid() references auth.users (id) on delete cascade;
create index if not exists todos_user_id_idx on public.todos (user_id);

-- ② 誰でも読み書きできた古い設定を取り消す
drop policy if exists "anon can read todos"   on public.todos;
drop policy if exists "anon can insert todos" on public.todos;
drop policy if exists "anon can update todos" on public.todos;
drop policy if exists "anon can delete todos" on public.todos;
revoke all on table public.todos from anon;
revoke all on sequence public.todos_id_seq from anon;

-- ③ 既存のタスク（持ち主なし）の扱い
--   自分のものにする場合：下の行の先頭の「-- 」を消して、メールアドレスを登録したものに書き換える
-- update public.todos set user_id = (select id from auth.users where email = 'あなたのメールアドレス') where user_id is null;
--   いらない場合：持ち主のないタスクを削除する
delete from public.todos where user_id is null;

-- ④ 持ち主を必須にする
alter table public.todos alter column user_id set not null;

-- ⑤ ログインしたユーザーに、自分のタスクだけ読み書きを許可する
grant select, insert, update, delete on table public.todos to authenticated;
grant usage, select on sequence public.todos_id_seq to authenticated;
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
