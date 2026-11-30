import type { SupabaseClient } from "@supabase/supabase-js";
import { AuthForm } from "./components/AuthForm";
import { TodoForm } from "./components/TodoForm";
import { TodoList } from "./components/TodoList";
import { useAuth } from "./hooks/useAuth";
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

  return <AuthGate supabase={supabase} />;
}

// ログインしていればToDo画面、していなければログイン画面を出す
function AuthGate({ supabase }: { supabase: SupabaseClient }) {
  const { session, checking } = useAuth(supabase);

  return (
    <main className="container">
      <h1 className="title">ToDoリスト</h1>
      {checking ? (
        <p className="empty-message">読み込み中…</p>
      ) : session ? (
        <>
          <div className="user-bar">
            <span className="user-email">{session.user.email}</span>
            <button className="link-button" onClick={() => supabase.auth.signOut()}>
              ログアウト
            </button>
          </div>
          {/* key にユーザーIDを渡し、ユーザーが変わったら中身を作り直す */}
          <TodoApp key={session.user.id} />
        </>
      ) : (
        <AuthForm supabase={supabase} />
      )}
    </main>
  );
}

function TodoApp() {
  const {
    todos, remaining, loading, error, legacyCount,
    addTodo, toggleTodo, deleteTodo, importLegacyTodos, discardLegacyTodos,
  } = useTodos();

  return (
    <>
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
    </>
  );
}
