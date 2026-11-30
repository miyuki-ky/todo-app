import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// 環境変数が設定されていれば Supabase に接続する。なければ null（画面に案内を出す）
export const supabase = url && anonKey ? createClient(url, anonKey) : null;
