import { useEffect, useState } from "react";
import type { Todo } from "../types";

// localStorage に保存するときの名前（キー）
// 旧バージョン（素のJavaScript版）と同じキーなので、保存済みのタスクはそのまま引き継がれます
const STORAGE_KEY = "todos";

// 読み込んだデータが Todo の形になっているかチェックする
function isTodo(value: unknown): value is Todo {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === "number" &&
    typeof v.text === "string" &&
    typeof v.completed === "boolean"
  );
}

// localStorage からタスクを読み込む
function loadTodos(): Todo[] {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === null) return [];
  try {
    const parsed: unknown = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed.filter(isTodo) : [];
  } catch {
    return []; // データが壊れていた場合は空の配列
  }
}

// タスクの状態と操作をまとめたカスタムフック
export function useTodos() {
  // 初回だけ localStorage から読み込む
  const [todos, setTodos] = useState<Todo[]>(loadTodos);

  // todos が変わるたびに保存する
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }, [todos]);

  // タスクを追加する
  const addTodo = (text: string) => {
    const newTodo: Todo = { id: Date.now(), text, completed: false };
    setTodos((prev) => [...prev, newTodo]);
  };

  // 完了 / 未完了を切り替える
  const toggleTodo = (id: number) => {
    setTodos((prev) =>
      prev.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo,
      ),
    );
  };

  // タスクを削除する
  const deleteTodo = (id: number) => {
    setTodos((prev) => prev.filter((todo) => todo.id !== id));
  };

  const remaining = todos.filter((todo) => !todo.completed).length;

  return { todos, remaining, addTodo, toggleTodo, deleteTodo };
}
