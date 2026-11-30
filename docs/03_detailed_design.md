# 3. 詳細設計書

画面は 4 つの部品（コンポーネント）と 2 つのカスタムフックで作る。データの読み書きは `useTodos`、ログイン状態は `useAuth` にまとめ、画面部品は表示だけを担当する。

## 3.1 ファイル構成

| ファイル | 役割 |
| --- | --- |
| `src/main.tsx` | エントリーポイント。`App` を画面に表示する |
| `src/App.tsx` | `App`（設定チェック）、`AuthGate`（ログイン判定）、`TodoApp`（ToDo 画面） |
| `src/lib/supabase.ts` | 環境変数から Supabase クライアントを作る。未設定なら `null` |
| `src/hooks/useAuth.ts` | ログイン状態（セッション）の管理 |
| `src/hooks/useTodos.ts` | タスクの状態管理とデータベースへの読み書き |
| `src/components/AuthForm.tsx` | ログイン / 新規登録フォーム |
| `src/components/TodoForm.tsx` | タスク入力フォーム |
| `src/components/TodoList.tsx` | タスク一覧。0件なら「タスクはありません」 |
| `src/components/TodoItem.tsx` | タスク1件分（チェックボックス、文字、削除ボタン） |
| `src/types.ts` | `Todo` 型（`id: number` / `text: string` / `completed: boolean`） |
| `src/index.css` | スタイル。480px 以下はスマホ向け |

## 3.2 カスタムフック

**useAuth(supabase)**

| 戻り値 | 型 | 説明 |
| --- | --- | --- |
| `session` | `Session \| null` | ログイン中のセッション。未ログインなら `null` |
| `checking` | `boolean` | 起動直後に保存済みセッションを確認している間 `true` |

起動時に `auth.getSession()` で前回のログインを読み込み、`auth.onAuthStateChange` でログインやログアウトを検知する。

**useTodos()**

| 戻り値 | 型 | 説明 |
| --- | --- | --- |
| `todos` | `Todo[]` | 自分のタスク（登録順） |
| `remaining` | `number` | 未完了の件数 |
| `loading` | `boolean` | 一覧を読み込み中は `true` |
| `error` | `string \| null` | 画面に出すエラー文 |
| `legacyCount` | `number` | localStorage に残る旧データの件数 |
| `addTodo(text)` | 関数 | タスクを追加 |
| `toggleTodo(id)` | 関数 | 完了 / 未完了を切り替え |
| `deleteTodo(id)` | 関数 | タスクを削除 |
| `importLegacyTodos()` | 関数 | 旧データをデータベースへ移す |
| `discardLegacyTodos()` | 関数 | 旧データを捨てる |

## 3.3 処理の詳細

| 処理 | 手順 | 失敗したとき |
| --- | --- | --- |
| 一覧の読み込み | `id, text, completed` を `created_at` の昇順で取得。本人の行だけが返るのは RLS の働き | 「タスクを読み込めませんでした」を表示 |
| 追加 | 入力の前後の空白を取り、空なら何もしない。`text` だけを insert し、返ってきた行を一覧の末尾に足す。`user_id` は DB が自動で入れる | 「タスクを追加できませんでした」を表示 |
| 完了切り替え | 先に画面を切り替え、その後 `completed` を update。成功したらエラー表示を消す | 画面を元に戻し「タスクを更新できませんでした」を表示 |
| 削除 | 先に画面から消し、その後 delete。成功したらエラー表示を消す | 一覧を元に戻し「タスクを削除できませんでした」を表示 |
| 旧データ移行 | localStorage の `todos` を読み、形が正しいものだけをまとめて insert。成功したら localStorage を消して一覧を読み直す | 「旧データを移せませんでした」を表示。localStorage は残す |
| ログイン | `signInWithPassword` を呼ぶ。成功すると `useAuth` が検知して ToDo 画面へ | 英語のエラーを日本語にして表示（3.4） |
| 新規登録 | `signUp` を呼ぶ。確認メールの戻り先は表示中のページの URL。セッションが返らなければ確認メールの案内を出してログイン画面へ | 同上 |
| ログアウト | `signOut` を呼ぶ。`TodoApp` はユーザー ID を key にしているので、別のユーザーが入ると中身が作り直される | ― |

## 3.4 認証エラーの日本語化

| Supabase のメッセージに含まれる語 | 画面の表示 |
| --- | --- |
| Invalid login credentials | メールアドレスかパスワードが違います |
| Email not confirmed | メールアドレスの確認が済んでいません。届いたメールのリンクを開いてください |
| already registered | このメールアドレスはすでに登録されています |
| Password should be | パスワードは6文字以上にしてください |
| rate limit | 短時間に試しすぎました。しばらく待ってからもう一度お試しください |
| 上記以外 | Supabase のメッセージをそのまま表示 |

## 3.5 入力チェック

| 項目 | 画面でのチェック | DB でのチェック |
| --- | --- | --- |
| タスクの内容 | 最大 100 文字、前後の空白を除いて空なら追加しない | 1〜100 文字（CHECK 制約） |
| メールアドレス | 必須、メール形式 | Supabase Auth が検証 |
| パスワード | 必須、6 文字以上 | Supabase Auth が検証 |
| 旧データ | `text` が文字列、`completed` が真偽値のものだけ採用 | 上記の CHECK 制約 |
