import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import type { Todo } from "../types";

// 旧バージョン（localStorage 保存）で使っていたキー
const LEGACY_STORAGE_KEY = "todos";

// データベースから取り出す列
const COLUMNS = "id, text, completed";

// localStorage に残っている旧データを読み込む
function loadLegacyTodos(): Pick<Todo, "text" | "completed">[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(LEGACY_STORAGE_KEY) ?? "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (v): v is Todo =>
          typeof v === "object" && v !== null &&
          typeof v.text === "string" && typeof v.completed === "boolean",
      )
      .map(({ text, completed }) => ({ text, completed }));
  } catch {
    return [];
  }
}

// タスクの状態と、データベースへの読み書きをまとめたカスタムフック
export function useTodos() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [legacyTodos, setLegacyTodos] = useState(loadLegacyTodos);

  // エラーが起きたら画面に表示する
  const handleError = (message: string, err: { message: string }) => {
    setError(`${message}（${err.message}）`);
  };

  // データベースからタスク一覧を読み込む
  const fetchTodos = useCallback(async () => {
    if (!supabase) return;
    setLoading(true);
    const { data, error } = await supabase
      .from("todos")
      .select(COLUMNS)
      .order("created_at", { ascending: true });
    if (error) {
      handleError("タスクを読み込めませんでした", error);
    } else {
      setTodos(data as Todo[]);
      setError(null);
    }
    setLoading(false);
  }, []);

  // 最初に1回だけ読み込む
  useEffect(() => {
    fetchTodos();
  }, [fetchTodos]);

  // タスクを追加する
  const addTodo = async (text: string) => {
    if (!supabase) return;
    const { data, error } = await supabase
      .from("todos")
      .insert({ text })
      .select(COLUMNS)
      .single();
    if (error) return handleError("タスクを追加できませんでした", error);
    setTodos((prev) => [...prev, data as Todo]);
    setError(null);
  };

  // 完了 / 未完了を切り替える（先に画面を変えて、失敗したら元に戻す）
  const toggleTodo = async (id: number) => {
    if (!supabase) return;
    const target = todos.find((todo) => todo.id === id);
    if (!target) return;
    const completed = !target.completed;
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, completed } : t)));

    const { error } = await supabase.from("todos").update({ completed }).eq("id", id);
    if (error) {
      setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, completed: !completed } : t)));
      handleError("タスクを更新できませんでした", error);
    } else {
      setError(null); // 成功したら、前に出ていたエラー表示を消す
    }
  };

  // タスクを削除する（先に画面から消して、失敗したら元に戻す）
  const deleteTodo = async (id: number) => {
    if (!supabase) return;
    const before = todos;
    setTodos((prev) => prev.filter((todo) => todo.id !== id));

    const { error } = await supabase.from("todos").delete().eq("id", id);
    if (error) {
      setTodos(before);
      handleError("タスクを削除できませんでした", error);
    } else {
      setError(null); // 成功したら、前に出ていたエラー表示を消す
    }
  };

  // localStorage の旧データをデータベースへ移す
  const importLegacyTodos = async () => {
    if (!supabase || legacyTodos.length === 0) return;
    const { error } = await supabase.from("todos").insert(legacyTodos);
    if (error) return handleError("旧データを移せませんでした", error);
    localStorage.removeItem(LEGACY_STORAGE_KEY);
    setLegacyTodos([]);
    await fetchTodos();
  };

  // 旧データを移さずに捨てる
  const discardLegacyTodos = () => {
    localStorage.removeItem(LEGACY_STORAGE_KEY);
    setLegacyTodos([]);
  };

  const remaining = todos.filter((todo) => !todo.completed).length;

  return {
    todos,
    remaining,
    loading,
    error,
    legacyCount: legacyTodos.length,
    addTodo,
    toggleTodo,
    deleteTodo,
    importLegacyTodos,
    discardLegacyTodos,
  };
}
