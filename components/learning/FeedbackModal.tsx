"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, RefreshCcw, Sparkles } from "lucide-react";

import { XPBar } from "./XPBar";

type FeedbackModalProps = {
  open: boolean;
  isCorrect: boolean;
  explanation: string;
  xpEarned: number;
  totalXp: number;
  previousTotalXp: number;
  actionsDisabled?: boolean;
  onPrimary: () => void;
  onSecondary: () => void;
};

export function FeedbackModal({
  open,
  isCorrect,
  explanation,
  xpEarned,
  totalXp,
  previousTotalXp,
  actionsDisabled = false,
  onPrimary,
  onSecondary,
}: FeedbackModalProps) {
  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="pointer-events-none absolute inset-x-0 bottom-6 z-30 px-4 md:px-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
        >
          <div className="pointer-events-auto relative mx-auto w-full max-w-full overflow-hidden rounded-[28px] border border-primary/28 bg-linear-to-br from-white via-[#f7fdff] to-primary-soft/55 shadow-[0_20px_48px_rgba(36,184,199,0.18)] backdrop-blur">
            <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-primary/25 via-accent/65 to-mint/35" />
            <div className="absolute inset-y-0 left-0 w-20 bg-linear-to-r from-primary-soft/50 to-transparent" />
            <div className="grid gap-5 p-5 md:grid-cols-[minmax(0,1.1fr)_auto] md:items-end md:px-7 md:py-6">
              <div className="space-y-3">
                <p
                  className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-semibold ${
                    isCorrect ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"
                  }`}
                >
                  {isCorrect ? "Good!" : "惜しいです"}
                </p>
                <div className="space-y-2">
                  <h3 className="text-3xl font-semibold tracking-tight text-text md:text-4xl">
                    {isCorrect ? "正解です！" : "もう一度確認しましょう"}
                  </h3>
                  <p className="text-sm leading-7 text-text-muted md:text-base">
                    {isCorrect
                      ? xpEarned > 0
                        ? "経験値が加算されました。このまま次のレッスンへ進めます。"
                        : "この問題の経験値はすでに獲得済みです。このまま次のレッスンへ進めます。"
                      : explanation}
                  </p>
                </div>
                {isCorrect ? (
                  <div className="rounded-[22px] border border-primary/16 bg-white/82 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]">
                    <div className="mb-3 flex items-center justify-between text-sm font-semibold text-primary">
                      <span className="inline-flex items-center gap-2">
                        <Sparkles className="h-4 w-4" />
                        {xpEarned > 0 ? `問題正解 +${xpEarned} XP` : "この問題のXPは獲得済みです"}
                      </span>
                    </div>
                    <XPBar totalXp={totalXp} previousTotalXp={previousTotalXp} compact />
                  </div>
                ) : null}
              </div>
              <div className="flex flex-col gap-3 md:min-w-64">
                <button
                  type="button"
                  onClick={onSecondary}
                  disabled={actionsDisabled}
                  className="button-secondary inline-flex h-12 items-center justify-center gap-2 px-5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isCorrect ? <ArrowLeft className="h-4 w-4" /> : <RefreshCcw className="h-4 w-4" />}
                  {isCorrect ? "スライドへ戻る" : "再回答する"}
                </button>
                <button
                  type="button"
                  onClick={onPrimary}
                  disabled={actionsDisabled}
                  className="button-primary inline-flex h-12 items-center justify-center gap-2 px-5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isCorrect ? "次へ進む" : "スライドへ戻る"}
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
