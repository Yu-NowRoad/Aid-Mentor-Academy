"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Crown, Sparkles, Star } from "lucide-react";

import { getLevelDefinition } from "@/lib/learning/levels";

export function LevelUpModal({
  open,
  level,
  onClose,
}: {
  open: boolean;
  level: number;
  onClose: () => void;
}) {
  const levelDefinition = getLevelDefinition(level);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/35 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            transition={{ type: "spring", stiffness: 260, damping: 22 }}
            className="relative w-full max-w-lg overflow-hidden rounded-[32px] border border-primary/25 bg-linear-to-br from-white via-[#f7fdff] to-primary-soft/65 p-8 text-center shadow-[0_28px_80px_rgba(36,184,199,0.25)]"
          >
            <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-primary/20 via-accent/65 to-mint/30" />
            <motion.div
              className="absolute -left-6 top-10 h-24 w-24 rounded-full bg-primary-soft/70 blur-2xl"
              animate={{ scale: [1, 1.08, 1], opacity: [0.55, 0.8, 0.55] }}
              transition={{ duration: 2.8, repeat: Number.POSITIVE_INFINITY, ease: "easeInOut" }}
            />
            <motion.div
              className="absolute -right-10 bottom-6 h-28 w-28 rounded-full bg-accent/20 blur-3xl"
              animate={{ scale: [1.05, 1, 1.05], opacity: [0.4, 0.7, 0.4] }}
              transition={{ duration: 3.2, repeat: Number.POSITIVE_INFINITY, ease: "easeInOut" }}
            />
            <div className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-white text-primary shadow-[0_18px_40px_rgba(36,184,199,0.2)]">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 12, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
                className="absolute inset-0 rounded-full border border-primary/15"
              />
              <Crown className="h-9 w-9" />
            </div>
            <div className="relative mt-6 flex items-center justify-center gap-2 text-primary">
              <Star className="h-4 w-4 fill-current" />
              <p className="text-sm font-semibold uppercase tracking-[0.24em]">Level Up</p>
              <Star className="h-4 w-4 fill-current" />
            </div>
            <h3 className="relative mt-3 text-5xl font-semibold tracking-tight text-text">Lv. {level}</h3>
            <p className="relative mt-3 text-xl font-semibold text-primary">{levelDefinition.title}</p>
            <p className="relative mt-4 text-sm leading-7 text-text-muted md:text-base">
              {levelDefinition.unlockMessage}
            </p>
            <button
              type="button"
              onClick={onClose}
              className="button-primary relative mt-7 h-12 px-7 text-sm font-semibold"
            >
              次へ進む
            </button>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
