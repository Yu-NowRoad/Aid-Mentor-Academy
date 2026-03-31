"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export function AuthForm() {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const supabase = createSupabaseBrowserClient();

    if (!supabase) {
      setMessage("Supabase の環境変数が設定されていません。");
      return;
    }

    setIsSubmitting(true);
    setMessage(null);

    const result =
      mode === "signin"
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({ email, password });

    setIsSubmitting(false);

    if (result.error) {
      setMessage(result.error.message);
      return;
    }

    if (mode === "signup") {
      setMessage("サインアップしました。確認メール設定がある場合はメールを確認してください。");
    } else {
      router.push("/home");
      router.refresh();
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card-base w-full max-w-md space-y-5 p-6 md:p-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight text-text">ログイン</h1>
        <p className="text-sm leading-6 text-text-muted">
          Aid Mentor Academy は認証済みユーザー前提です。メールアドレスとパスワードでログインしてください。
        </p>
      </div>

      <div className="flex rounded-full bg-surface-soft p-1 text-sm">
        <button
          type="button"
          onClick={() => setMode("signin")}
          className={`flex-1 rounded-full px-4 py-2 font-medium ${mode === "signin" ? "bg-white text-text shadow-[var(--shadow-soft)]" : "text-text-muted"}`}
        >
          ログイン
        </button>
        <button
          type="button"
          onClick={() => setMode("signup")}
          className={`flex-1 rounded-full px-4 py-2 font-medium ${mode === "signup" ? "bg-white text-text shadow-[var(--shadow-soft)]" : "text-text-muted"}`}
        >
          新規登録
        </button>
      </div>

      <label className="block space-y-2">
        <span className="text-sm font-medium text-text">メールアドレス</span>
        <input
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="w-full rounded-[18px] border border-border bg-white px-4 py-3 outline-none ring-0 placeholder:text-text-muted/70"
          placeholder="you@example.com"
        />
      </label>

      <label className="block space-y-2">
        <span className="text-sm font-medium text-text">パスワード</span>
        <input
          type="password"
          required
          minLength={6}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="w-full rounded-[18px] border border-border bg-white px-4 py-3 outline-none ring-0 placeholder:text-text-muted/70"
          placeholder="6文字以上"
        />
      </label>

      {message ? (
        <div className="rounded-[18px] bg-primary-soft/60 px-4 py-3 text-sm leading-6 text-text-muted">
          {message}
        </div>
      ) : null}

      <button
        type="submit"
        disabled={isSubmitting}
        className="button-primary h-12 w-full px-6 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? "送信中..." : mode === "signin" ? "ログインする" : "新規登録する"}
      </button>
    </form>
  );
}
