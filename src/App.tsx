import { TodoForm } from "./components/TodoForm";
import { TodoList } from "./components/TodoList";
import { useTodos } from "./hooks/useTodos";
import { supabase } from "./lib/supabase";

export default function App() {
  // Supabase の設定がまだのときは案内を表示する
  if (!supabase) {
    return (
      <main className="container">
        <h1 className="title">ToDoリスト</h1>
        <div className="notice notice-error">
          データベースの設定がありません。<br />
          <code>.env.example</code> をコピーして <code>.env.local</code> を作り、
          Supabase の URL とキーを書いてから <code>npm run dev</code> を再起動してください。
        </div>
      </main>
    );
  }

  return <TodoApp />;
}

function TodoApp() {
  const {
    todos, remaining, loading, error, legacyCount,
    addTodo, toggleTodo, deleteTodo, importLegacyTodos, discardLegacyTodos,
  } = useTodos();

  return (
    <main className="container">
      <h1 className="title">ToDoリスト</h1>

      {/* 旧バージョンのデータが残っているときの案内 */}
      {legacyCount > 0 && (
        <div className="notice">
          このブラウザに以前のタスクが {legacyCount} 件残っています。
          <div className="notice-actions">
            <button className="notice-button" onClick={importLegacyTodos}>
              データベースに移す
            </button>
            <button className="notice-button secondary" onClick={discardLegacyTodos}>
              削除する
            </button>
          </div>
        </div>
      )}

      {error && <div className="notice notice-error" role="alert">{error}</div>}

      <TodoForm onAdd={addTodo} />

      {loading ? (
        <p className="empty-message">読み込み中…</p>
      ) : (
        <>
          {/* 残りのタスク数を表示 */}
          <p className="todo-count">
            {todos.length > 0 ? `残り ${remaining} 件` : ""}
          </p>
          <TodoList todos={todos} onToggle={toggleTodo} onDelete={deleteTodo} />
        </>
      )}
    </main>
  );
}
