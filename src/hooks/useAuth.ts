import { useEffect, useState } from "react";
import type { Session, SupabaseClient } from "@supabase/supabase-js";

// ログイン状態を管理するカスタムフック
export function useAuth(supabase: SupabaseClient) {
  const [session, setSession] = useState<Session | null>(null);
  const [checking, setChecking] = useState(true); // 起動直後の確認中かどうか

  useEffect(() => {
    // 前回のログイン状態を読み込む（ブラウザに保存されている）
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setChecking(false);
    });

    // ログイン・ログアウトなどの変化を見張る
    const { data } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });
    return () => data.subscription.unsubscribe();
  }, [supabase]);

  return { session, checking };
}
