import { useState, type FormEvent } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";

type Props = {
  supabase: SupabaseClient;
};

type Mode = "login" | "signup";

// Supabase の英語のエラーを日本語にする
function toJapanese(message: string): string {
  if (message.includes("Invalid login credentials")) return "メールアドレスかパスワードが違います";
  if (message.includes("Email not confirmed")) return "メールアドレスの確認が済んでいません。届いたメールのリンクを開いてください";
  if (message.includes("already registered")) return "このメールアドレスはすでに登録されています";
  if (message.includes("Password should be")) return "パスワードは6文字以上にしてください";
  if (message.includes("rate limit")) return "短時間に試しすぎました。しばらく待ってからもう一度お試しください";
  return message;
}

// ログイン / 新規登録フォーム
export function AuthForm({ supabase }: Props) {
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setInfo(null);

    if (mode === "login") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setError(toJapanese(error.message));
      // 成功したら useAuth が変化を受け取り、自動でToDo画面に切り替わる
    } else {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: window.location.origin },
      });
      if (error) {
        setError(toJapanese(error.message));
      } else if (!data.session) {
        // メール確認が必要な設定のとき
        setInfo("確認メールを送りました。メールのリンクを開いてから、ログインしてください。");
        setMode("login");
      }
    }
    setBusy(false);
  };

  const switchMode = () => {
    setMode(mode === "login" ? "signup" : "login");
    setError(null);
    setInfo(null);
  };

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      <h2 className="auth-title">{mode === "login" ? "ログイン" : "新規登録"}</h2>

      {info && <div className="notice">{info}</div>}
      {error && <div className="notice notice-error" role="alert">{error}</div>}

      <label className="auth-label">
        メールアドレス
        <input
          type="email"
          className="todo-input"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </label>

      <label className="auth-label">
        パスワード（6文字以上）
        <input
          type="password"
          className="todo-input"
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          minLength={6}
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </label>

      <button type="submit" className="add-button auth-submit" disabled={busy}>
        {busy ? "お待ちください…" : mode === "login" ? "ログイン" : "登録する"}
      </button>

      <button type="button" className="link-button" onClick={switchMode}>
        {mode === "login" ? "はじめての方は新規登録" : "登録済みの方はログイン"}
      </button>
    </form>
  );
}
