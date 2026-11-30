import { useState, type FormEvent } from "react";

type Props = {
  onAdd: (text: string) => void | Promise<void>;
};

// タスク入力フォーム（追加ボタン / Enterキー）
export function TodoForm({ onAdd }: Props) {
  const [text, setText] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); // ページの再読み込みを止める
    const trimmed = text.trim(); // 前後の空白を取り除く
    if (trimmed === "") return; // 空なら何もしない
    onAdd(trimmed);
    setText(""); // 入力欄を空にする
  };

  return (
    <form className="todo-form" onSubmit={handleSubmit}>
      <input
        type="text"
        className="todo-input"
        placeholder="新しいタスクを入力"
        autoComplete="off"
        maxLength={100}
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <button type="submit" className="add-button">
        追加
      </button>
    </form>
  );
}
