# 5. DB仕様書

データベースは Supabase の PostgreSQL で、ログインしたユーザー（authenticated）だけが todos を使える。さらに RLS により、自分の行だけを読み書きできる。

## 5.1 環境

| 項目 | 値 |
| --- | --- |
| サービス | Supabase（Free プラン） |
| プロジェクト ID | wjnsfwdnopmmxnclsons |
| リージョン | ap-northeast-1（東京） |
| データベース | PostgreSQL |
| 接続方法 | `@supabase/supabase-js` から Data API（PostgREST）経由 |
| 使うキー | Publishable key（公開用）。Secret / service_role キーは使わない |

## 5.2 ロールごとの権限

| ロール | 誰か | todos への権限 | todos_id_seq への権限 |
| --- | --- | --- | --- |
| anon | ログインしていない人 | なし（revoke all） | なし |
| authenticated | ログイン中のユーザー | select / insert / update / delete | usage / select |

## 5.3 RLS（行レベルセキュリティ）ポリシー

todos では RLS を有効にしている。条件に合わない行は、読めず書けない。

| ポリシー名 | 操作 | 対象ロール | 条件 |
| --- | --- | --- | --- |
| users can read own todos | select | authenticated | using: `auth.uid() = user_id` |
| users can insert own todos | insert | authenticated | with check: `auth.uid() = user_id` |
| users can update own todos | update | authenticated | using / with check: `auth.uid() = user_id` |
| users can delete own todos | delete | authenticated | using: `auth.uid() = user_id` |

`auth.uid()` は `(select auth.uid())` の形で書き、行ごとに計算し直さないようにしている。

## 5.4 認証の設定（Supabase Auth）

| 項目 | 設定値 |
| --- | --- |
| ログイン方法 | メールアドレス + パスワード |
| メール確認 | あり（Confirm email） |
| Site URL | Vercel の公開 URL |
| Redirect URLs | `http://localhost:5173`（開発用） |
| 確認メールの送信上限 | 無料プランの標準メールでは1時間に数通まで |

## 5.5 SQL ファイルと適用手順

| ファイル | 使う場面 |
| --- | --- |
| `supabase/schema.sql` | 新しい Supabase プロジェクトに、テーブル・権限・RLS をまとめて作る |
| `supabase/migrate_add_login.sql` | ログインなし版のテーブルを、ログイン対応に作り変える（1回だけ） |

適用はどちらも、Supabase 管理画面の SQL Editor に貼り付けて Run する。移行用 SQL は次の順に処理する。

1. `user_id` 列とインデックスを追加する
2. 誰でも読み書きできた anon 用のポリシーと権限を取り消す
3. 持ち主のいない既存タスクを、指定ユーザーのものにするか削除する
4. `user_id` を必須にする
5. authenticated に権限を付け、本人限定の RLS ポリシーを作る

## 5.6 運用上の注意

- 新しい Supabase プロジェクトでは、新しいテーブルに権限が自動で付かないことがある。そのため、SQL で grant を明示している。付け忘れると「permission denied for table todos」になる。
- 管理画面の Table Editor で値を書き換えると、そのままアプリに反映される。
- 無料プランのプロジェクトは、しばらく使わないと一時停止されることがある。そのときは管理画面から再開する。
