import { LevelDefinition } from "@/types/learning";

export const QUESTION_CORRECT_XP = 10;
export const LESSON_COMPLETION_XP = 20;

export const LEVELS: LevelDefinition[] = [
  { level: 0, requiredTotalXp: 0, title: "スタート", unlockMessage: "最初の1問から始めましょう。" },
  { level: 1, requiredTotalXp: 10, title: "はじめの一歩", unlockMessage: "最初の正解です。学習が動き始めました。" },
  { level: 2, requiredTotalXp: 30, title: "少し慣れてきた", unlockMessage: "学習の流れに少しずつ慣れてきました。" },
  { level: 3, requiredTotalXp: 70, title: "基礎が見えてきた", unlockMessage: "ABAの見方が少しずつつながってきました。" },
  { level: 4, requiredTotalXp: 120, title: "整理が進んできた", unlockMessage: "観察の視点がだんだん整理されてきました。" },
  { level: 5, requiredTotalXp: 180, title: "基礎力が育ってきた", unlockMessage: "学んだことを現場に結びつけやすくなっています。" },
  { level: 6, requiredTotalXp: 250, title: "理解が安定してきた", unlockMessage: "支援を考える土台が着実に育っています。" },
  { level: 7, requiredTotalXp: 340, title: "応用の入口", unlockMessage: "基礎を使って考える余裕が出てきました。" },
  { level: 8, requiredTotalXp: 450, title: "実践の幅が広がる", unlockMessage: "現場での見立てに深みが出てきています。" },
  { level: 9, requiredTotalXp: 580, title: "かなり育ってきた", unlockMessage: "一歩ずつ積み上げた理解が形になってきました。" },
  { level: 10, requiredTotalXp: 730, title: "次の景色が見える", unlockMessage: "新しいコースも楽しめる力がついてきました。" },
];

export function getCurrentLevel(totalXp: number) {
  return LEVELS.reduce((current, level) => {
    return totalXp >= level.requiredTotalXp ? level.level : current;
  }, 0);
}

export function getLevelProgress(totalXp: number) {
  const currentIndex = LEVELS.findLastIndex((level) => totalXp >= level.requiredTotalXp);
  const safeIndex = currentIndex >= 0 ? currentIndex : 0;
  const current = LEVELS[safeIndex];
  const next = LEVELS[safeIndex + 1] ?? null;
  const previous = LEVELS[safeIndex - 1] ?? LEVELS[0];
  const fallbackSpan = Math.max(current.requiredTotalXp - previous.requiredTotalXp, QUESTION_CORRECT_XP);
  const nextRequiredTotalXp = next?.requiredTotalXp ?? current.requiredTotalXp + fallbackSpan;
  const span = Math.max(nextRequiredTotalXp - current.requiredTotalXp, 1);
  const rawCurrentLevelXp = totalXp - current.requiredTotalXp;
  const currentLevelXp = next ? rawCurrentLevelXp : Math.min(rawCurrentLevelXp, span);
  const nextLevelXp = span;

  return {
    level: current.level,
    totalXp,
    currentLevelXp,
    nextLevelXp,
    nextRequiredTotalXp,
    nextLevel: next?.level ?? null,
    isMaxLevel: next === null,
    percent: Math.min(Math.max((currentLevelXp / span) * 100, 0), 100),
  };
}

export function getLevelDefinition(level: number) {
  return LEVELS.find((item) => item.level === level) ?? LEVELS[0];
}
