import type { Todo } from "../types";

type Props = {
  todo: Todo;
  onToggle: (id: number) => void;
  onDelete: (id: number) => void;
};

// タスク1件分の表示
export function TodoItem({ todo, onToggle, onDelete }: Props) {
  return (
    <li className={todo.completed ? "todo-item completed" : "todo-item"}>
      <input
        type="checkbox"
        className="todo-checkbox"
        checked={todo.completed}
        onChange={() => onToggle(todo.id)}
        aria-label={`「${todo.text}」を完了にする`}
      />
      {/* React は文字を自動でエスケープするので安全に表示できます */}
      <span className="todo-text">{todo.text}</span>
      <button className="delete-button" onClick={() => onDelete(todo.id)}>
        削除
      </button>
    </li>
  );
}
