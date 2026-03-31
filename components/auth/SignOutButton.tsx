"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";

import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export function SignOutButton() {
  const router = useRouter();

  async function handleSignOut() {
    const supabase = createSupabaseBrowserClient();

    if (!supabase) {
      return;
    }

    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={handleSignOut}
      className="button-secondary inline-flex h-11 items-center gap-2 px-4 text-sm font-medium"
    >
      <LogOut className="h-4 w-4" />
      ログアウト
    </button>
  );
}
