# ToDoリスト

React + TypeScript + Vite で作ったシンプルなToDoアプリです。
タスクは Supabase（クラウドのデータベース）に保存され、メールアドレスとパスワードでログインした本人のタスクだけが表示されます。

## 最初の準備（Supabase）

1. https://supabase.com でアカウントを作り、「New project」でプロジェクトを作成
2. 左メニュー「SQL Editor」を開き、`supabase/schema.sql` の中身を貼り付けて「Run」
3. URL とキーを確認
   - **URL**：`https://<Project ID>.supabase.co`（Project ID は「Project Settings → General」、または画面上部の「Connect」で確認）
   - **キー**：左メニュー「Project Settings → API Keys」の **Publishable key**（`sb_publishable_...`）。旧形式の **anon public** キーでも可
   - ⚠️ Secret key / service_role キーは管理者用なので絶対に使わないこと
4. 「Authentication → URL Configuration」の **Site URL** を `http://localhost:5173` にする（確認メールのリンク先。公開したらその URL に変更）
5. `.env.example` をコピーして `.env.local` を作り、2つの値を書き換える

```bash
cp .env.example .env.local
```

> `.env.local` は Git に含まれません（`.gitignore` 済み）。
> ログイン機能なしの版でテーブルを作っていた場合は、`schema.sql` ではなく `supabase/migrate_add_login.sql` を実行してください。

## 使い方

```bash
npm install     # 最初に1回だけ
npm run dev     # 開発サーバーを起動（http://localhost:5173）
npm run build   # 型チェック＋本番用ビルド（dist/ に出力）
```

## フォルダ構成

```
src/
  main.tsx              エントリーポイント
  App.tsx               画面全体
  types.ts              Todo の型
  hooks/useTodos.ts     タスクの状態管理と Supabase への読み書き
  hooks/useAuth.ts      ログイン状態の管理
  lib/supabase.ts       Supabase への接続
  components/
    AuthForm.tsx        ログイン / 新規登録フォーム
    TodoForm.tsx        入力フォーム
    TodoList.tsx        一覧（0件のときはメッセージ表示）
    TodoItem.tsx        タスク1件分
  index.css             スタイル
supabase/
  schema.sql            テーブル作成用の SQL（新しく作る場合）
  migrate_add_login.sql ログインなし版からの移行用 SQL
```

## 設計ドキュメント

要件定義書・基本設計書・詳細設計書・テーブル設計書・DB仕様書・テスト仕様書は [`docs/`](docs/README.md) にあります。
