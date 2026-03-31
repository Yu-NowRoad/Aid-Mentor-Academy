type ErrorLike = {
  code?: string;
  message?: string;
  details?: string | null;
  hint?: string | null;
};

export class LearningDataError extends Error {
  context: string;
  code?: string;
  details?: string | null;
  hint?: string | null;

  constructor(context: string, error: ErrorLike | string) {
    const message = typeof error === "string" ? error : error.message ?? "Learning data error";
    super(message);
    this.name = "LearningDataError";
    this.context = context;
    if (typeof error !== "string") {
      this.code = error.code;
      this.details = error.details ?? null;
      this.hint = error.hint ?? null;
    }
  }
}

export function wrapLearningError(context: string, error: ErrorLike | null) {
  if (!error) {
    return;
  }

  const wrapped = new LearningDataError(context, error);
  logLearningError(wrapped);
  throw wrapped;
}

export function logLearningError(error: LearningDataError) {
  console.error("[learning]", {
    context: error.context,
    code: error.code,
    message: error.message,
    details: error.details,
    hint: error.hint,
  });
}

export function getLearningErrorSummary(error: unknown) {
  if (error instanceof LearningDataError) {
    return {
      title: "学習データの読み込みに失敗しました",
      description:
        error.code === "PGRST205"
          ? "Supabase 側に必要なテーブルがまだ反映されていない可能性があります。migration と seed の反映を確認してください。"
          : "Supabase 接続、RLS、seed の状態を確認してください。",
      details: [error.context, error.code, error.message].filter(Boolean).join(" / "),
    };
  }

  return {
    title: "画面の読み込みに失敗しました",
    description: "時間をおいて再読み込みしてください。改善しない場合は接続設定を確認してください。",
    details: null,
  };
}

export function isLearningDataError(error: unknown) {
  return error instanceof LearningDataError;
}
