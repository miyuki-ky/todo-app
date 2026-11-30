# 4. テーブル設計書

アプリが作るテーブルは `public.todos` の 1 つだけで、ユーザー情報は Supabase が管理する `auth.users` を参照する。

## 4.1 テーブル一覧

| スキーマ | テーブル | 説明 | 作成者 |
| --- | --- | --- | --- |
| public | todos | タスク | 本アプリ（`supabase/schema.sql`） |
| auth | users | ログインユーザー | Supabase Auth（自動で用意される） |

## 4.2 todos テーブルの列定義

| No | 列名 | 論理名 | データ型 | NULL | 初期値 | キー / 制約 | 説明 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | id | タスク ID | bigint | 不可 | 自動採番（generated always as identity） | PK | タスクを一意に識別する番号 |
| 2 | user_id | 持ち主 | uuid | 不可 | `auth.uid()`（ログイン中のユーザー ID） | FK → auth.users.id（on delete cascade） | タスクを登録したユーザー |
| 3 | text | タスクの内容 | text | 不可 | なし | CHECK：1〜100 文字 | 画面に表示する文字 |
| 4 | completed | 完了フラグ | boolean | 不可 | false | なし | true = 完了、false = 未完了 |
| 5 | created_at | 登録日時 | timestamptz | 不可 | now() | なし | 一覧の並び順に使う。UTC で保存 |

## 4.3 インデックス

| 名前 | 列 | 種類 | 目的 |
| --- | --- | --- | --- |
| todos_pkey | id | 主キー（一意） | 1件の更新・削除 |
| todos_user_id_idx | user_id | B-tree | 自分のタスクを絞り込む処理（RLS）を速くする |

## 4.4 テーブルの関係

1人のユーザー（auth.users）は 0 件以上のタスク（todos）を持つ。ユーザーを削除すると、その人のタスクも自動で削除される。

```text
auth.users (id)  1 ──── 0..* todos (user_id)
```

## 4.5 データ例

| id | user_id | text | completed | created_at |
| --- | --- | --- | --- | --- |
| 1 | 3f1c…（ユーザー A） | 牛乳を買う | false | 2026-11-30 01:23:45+00 |
| 2 | 3f1c…（ユーザー A） | 資料を作る | true | 2026-11-30 02:10:00+00 |
