import { createSupabaseServerClient } from "@/lib/supabase/server";
import { LEVELS, getLevelProgress } from "./levels";
import { wrapLearningError } from "./errors";

export class LearningAuthError extends Error {
  constructor(message = "Authentication required") {
    super(message);
    this.name = "LearningAuthError";
  }
}

export async function getLearningSupabase() {
  const supabase = await createSupabaseServerClient();

  if (!supabase) {
    throw new Error(
      "Supabase environment variables are missing. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    );
  }

  return supabase;
}

export async function getCurrentLearningUserId() {
  const supabase = await getLearningSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new LearningAuthError();
  }

  return user.id;
}

export async function ensureUserProfile(userId: string) {
  const supabase = await getLearningSupabase();

  const { error } = await supabase.from("user_profiles").upsert(
    {
      user_id: userId,
      current_level: 1,
      total_xp: 0,
      current_level_xp: 0,
      streak_days: 0,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" },
  );

  if (error) {
    wrapLearningError("profiles.ensure_user_profile", error);
  }
}

export async function getLevelDefinitions() {
  return LEVELS.map((level) => ({
    level: level.level,
    required_total_xp: level.requiredTotalXp,
    title: level.title,
    unlock_message: level.unlockMessage,
  }));
}

export function resolveLevelProgress(
  _levels: { level: number; required_total_xp: number; title: string; unlock_message: string }[],
  totalXp: number,
) {
  const progress = getLevelProgress(totalXp);
  return {
    currentLevel: progress.level,
    currentLevelXp: progress.currentLevelXp,
    nextLevelXp: progress.nextLevelXp,
    nextRequiredTotalXp: progress.nextRequiredTotalXp,
    percent: progress.percent,
    nextLevel: progress.nextLevel,
    isMaxLevel: progress.isMaxLevel,
  };
}

export async function syncUserProfileXp(userId: string) {
  const supabase = await getLearningSupabase();
  const [levels, logsResponse] = await Promise.all([
    getLevelDefinitions(),
    supabase.from("user_xp_logs").select("xp_delta").eq("user_id", userId),
  ]);

  if (logsResponse.error) {
    wrapLearningError("xp_logs.select_for_profile_sync", logsResponse.error);
  }

  const totalXp = (logsResponse.data ?? []).reduce((sum, row) => sum + row.xp_delta, 0);
  const progress = resolveLevelProgress(levels, totalXp);
  const storedCurrentLevel = Math.max(progress.currentLevel, 1);

  const { error } = await supabase
    .from("user_profiles")
    .update({
      total_xp: totalXp,
      current_level: storedCurrentLevel,
      current_level_xp: progress.currentLevelXp,
      updated_at: new Date().toISOString(),
    })
    .eq("user_id", userId);

  if (error) {
    wrapLearningError("profiles.update_after_xp_sync", error);
  }

  return {
    totalXp,
    currentLevel: progress.currentLevel,
    currentLevelXp: progress.currentLevelXp,
    nextLevelXp: progress.nextLevelXp,
    nextRequiredTotalXp: progress.nextRequiredTotalXp,
    isMaxLevel: progress.isMaxLevel,
  };
}

export async function touchUserProfile(userId: string) {
  const supabase = await getLearningSupabase();
  const { error } = await supabase
    .from("user_profiles")
    .update({
      last_studied_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("user_id", userId);

  if (error) {
    wrapLearningError("profiles.touch_last_studied", error);
  }
}

export function isDuplicateError(error: { code?: string; message?: string } | null) {
  if (!error) {
    return false;
  }

  return error.code === "23505" || error.message?.toLowerCase().includes("duplicate") === true;
}
