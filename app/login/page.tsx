import { redirect } from "next/navigation";
import { Sparkles } from "lucide-react";

import { AuthForm } from "@/components/auth/AuthForm";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const supabase = await createSupabaseServerClient();

  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      redirect("/home");
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-bg px-4 py-10">
      <div className="grid w-full max-w-5xl gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
        <section className="card-soft p-8 md:p-10">
          <div className="inline-flex h-14 w-14 items-center justify-center rounded-3xl bg-white text-primary shadow-[var(--shadow-soft)]">
            <Sparkles className="h-6 w-6" />
          </div>
          <h1 className="mt-6 text-4xl font-semibold tracking-tight text-text">
            小さく学んで、
            <br />
            現場で使える理解を積み上げる
          </h1>
          <p className="mt-4 max-w-xl text-base leading-8 text-text-muted">
            Aid Mentor Academy は、ABA を短いレッスンと問題で気持ちよく学べる学習アプリです。ログインすると、進捗・XP・レベルアップが自分のアカウントに保存されます。
          </p>
        </section>
        <AuthForm />
      </div>
    </div>
  );
}
