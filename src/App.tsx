import { TodoForm } from "./components/TodoForm";
import { TodoList } from "./components/TodoList";
import { useTodos } from "./hooks/useTodos";

export default function App() {
  const { todos, remaining, addTodo, toggleTodo, deleteTodo } = useTodos();

  return (
    <main className="container">
      <h1 className="title">ToDoリスト</h1>

      <TodoForm onAdd={addTodo} />

      {/* 残りのタスク数を表示 */}
      <p className="todo-count">
        {todos.length > 0 ? `残り ${remaining} 件` : ""}
      </p>

      <TodoList todos={todos} onToggle={toggleTodo} onDelete={deleteTodo} />
    </main>
  );
}
