import { motion } from "framer-motion";

import { getLevelProgress } from "@/lib/learning/levels";

export function XPBar({
  totalXp,
  previousTotalXp,
  compact = false,
}: {
  totalXp: number;
  previousTotalXp?: number;
  compact?: boolean;
}) {
  const progress = getLevelProgress(totalXp);
  const previousProgress = previousTotalXp === undefined ? progress : getLevelProgress(previousTotalXp);
  const crossedLevel = previousTotalXp !== undefined && progress.level > previousProgress.level;
  const displayLevel = crossedLevel ? previousProgress.level : progress.level;
  const displayCurrentXp = crossedLevel ? progress.totalXp : progress.totalXp;
  const displayNextXp = crossedLevel
    ? previousProgress.nextRequiredTotalXp
    : progress.nextRequiredTotalXp;
  const displayPercent = crossedLevel ? 100 : progress.percent;
  const displayLabel = progress.isMaxLevel && !crossedLevel ? "MAX" : `${displayCurrentXp} / ${displayNextXp}`;

  return (
    <div className={compact ? "space-y-1.5" : "space-y-2"}>
      <div
        className={`flex items-center justify-between font-medium text-text-muted ${compact ? "text-xs" : "text-sm"}`}
      >
        <span>Lv. {displayLevel} のXP</span>
        <span>{displayLabel}</span>
      </div>
      <div
        className={`${compact ? "h-2.5" : "h-3"} relative overflow-hidden rounded-full bg-slate-100`}
      >
        <motion.div
          className="relative h-full rounded-full bg-gradient-to-r from-accent via-primary to-mint shadow-[0_0_18px_rgba(79,156,249,0.35)]"
          initial={{ width: `${previousProgress.percent}%` }}
          animate={{ width: `${displayPercent}%` }}
          transition={{ duration: 1.85, ease: [0.16, 0.9, 0.2, 1] }}
        >
          <motion.div
            className="absolute inset-y-0 w-14 bg-linear-to-r from-white/0 via-white/55 to-white/0"
            initial={{ x: "-140%" }}
            animate={{ x: "260%" }}
            transition={{ duration: 1.6, ease: "easeOut" }}
          />
        </motion.div>
      </div>
    </div>
  );
}
