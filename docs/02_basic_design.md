# 2. 基本設計書

ブラウザで動く React アプリが Supabase を直接呼び出す構成で、自前の API サーバーは持たない。アクセス制御はデータベース側（RLS）で行う。

## 2.1 システム構成

![システム構成図：GitHub・Vercel・ブラウザ・Supabase](images/system-architecture.png)

Vercel は画面のファイルを配るだけで、ログインとデータの読み書きはブラウザから Supabase へ直接行う。

| 要素 | 使用技術 | 役割 |
| --- | --- | --- |
| フロントエンド | React 19 / TypeScript / Vite | 画面の表示と操作。ビルドして静的ファイルにする |
| ホスティング | Vercel（Hobby） | 静的ファイルの配信。GitHub の main ブランチが更新されると自動で再公開 |
| 認証 | Supabase Auth | 新規登録、ログイン、確認メール、セッション管理 |
| データベース | Supabase（PostgreSQL、東京リージョン） | タスクの保存。RLS で本人の行だけを読み書き可能にする |
| ソース管理 | GitHub（miyuki-ky/todo-app） | コードの管理と Vercel への連携 |

## 2.2 画面一覧

| ID | 画面 | 表示条件 | 主な要素 |
| --- | --- | --- | --- |
| S-00 | 設定エラー画面 | 接続先の環境変数がない | 設定手順の案内 |
| S-01 | ログイン画面 | 未ログイン | メールアドレス、パスワード、ログインボタン、新規登録への切り替え |
| S-02 | 新規登録画面 | 未ログインで「新規登録」を選んだ | メールアドレス、パスワード、登録ボタン、ログインへの切り替え |
| S-03 | ToDo 画面 | ログイン済み | ユーザー表示、ログアウト、入力フォーム、残り件数、タスク一覧、旧データ移行の案内 |

画面は URL では切り替えず、ログイン状態によって 1ページの中身を入れ替える。新規登録後は確認メールの案内を出してログイン画面に戻り、ログインに成功すると ToDo 画面に切り替わる。

## 2.3 機能と画面の対応

| 機能 ID | 機能 | 画面 | 利用する Supabase の機能 |
| --- | --- | --- | --- |
| F-01 | 新規登録 | S-02 | Auth `signUp` |
| F-02 | ログイン | S-01 | Auth `signInWithPassword` |
| F-03 | ログアウト | S-03 | Auth `signOut` |
| F-04 | タスク一覧表示 | S-03 | todos の select |
| F-05 | タスク追加 | S-03 | todos の insert |
| F-06 | 完了切り替え | S-03 | todos の update |
| F-07 | タスク削除 | S-03 | todos の delete |
| F-08 | 残り件数表示 | S-03 | なし（画面側で計算） |
| F-09 | 旧データ移行 | S-03 | todos の insert（まとめて追加） |
| F-10 | エラー表示 | S-01〜S-03 | なし |

## 2.4 環境変数

| 名前 | 内容 | 設定場所 |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Supabase プロジェクトの URL | 開発：`.env.local`　公開：Vercel の Environment Variables |
| `VITE_SUPABASE_ANON_KEY` | 公開用キー（Publishable key または anon key） | 同上 |
