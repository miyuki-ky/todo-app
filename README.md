# ToDoリスト

React + TypeScript + Vite で作ったシンプルなToDoアプリです。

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
  hooks/useTodos.ts     タスクの状態管理と localStorage 保存
  components/
    TodoForm.tsx        入力フォーム
    TodoList.tsx        一覧（0件のときはメッセージ表示）
    TodoItem.tsx        タスク1件分
  index.css             スタイル
```
