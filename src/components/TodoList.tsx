import type { Todo } from "../types";
import { TodoItem } from "./TodoItem";

type Props = {
  todos: Todo[];
  onToggle: (id: number) => void;
  onDelete: (id: number) => void;
};

// タスク一覧
export function TodoList({ todos, onToggle, onDelete }: Props) {
  // タスクが0件なら「タスクはありません」を表示
  if (todos.length === 0) {
    return <p className="empty-message">タスクはありません</p>;
  }

  return (
    <ul className="todo-list">
      {todos.map((todo) => (
        <TodoItem
          key={todo.id}
          todo={todo}
          onToggle={onToggle}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
}
