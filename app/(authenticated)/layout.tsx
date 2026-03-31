import Link from "next/link";
import { BookOpen, Sparkles } from "lucide-react";
import { ReactNode } from "react";

import { SignOutButton } from "@/components/auth/SignOutButton";
import { requireAuthenticatedUser } from "@/lib/auth/session";

export default function AuthenticatedLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <AuthenticatedLayoutInner>{children}</AuthenticatedLayoutInner>;
}

async function AuthenticatedLayoutInner({ children }: { children: ReactNode }) {
  const user = await requireAuthenticatedUser();

  return (
    <div className="min-h-screen bg-bg text-text">
      <header className="sticky top-0 z-40 border-b border-white/60 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link href="/home" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary-soft text-primary shadow-[var(--shadow-soft)]">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-medium text-text-muted">Aid Mentor</p>
              <p className="text-lg font-semibold text-text">Academy</p>
            </div>
          </Link>
          <nav className="flex items-center gap-3 text-sm">
            <Link
              href="/home"
              className="rounded-full px-4 py-2 font-medium text-text-muted transition hover:bg-primary-soft/60 hover:text-primary"
            >
              ホーム
            </Link>
            <Link
              href="/courses"
              className="rounded-full px-4 py-2 font-medium text-text-muted transition hover:bg-primary-soft/60 hover:text-primary"
            >
              コース
            </Link>
            <div className="hidden items-center gap-2 rounded-full bg-primary-soft/70 px-4 py-2 text-primary md:flex">
              <BookOpen className="h-4 w-4" />
              学習モード
            </div>
            <div className="hidden rounded-full bg-surface-soft px-4 py-2 text-xs text-text-muted lg:block">
              {user.email}
            </div>
            <SignOutButton />
          </nav>
        </div>
      </header>
      <main>{children}</main>
    </div>
  );
}
